/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck — port del validador del paquete 4.4 (#8773): misma lógica de reglas R1–R40, sin tipos; R41 y R42–R46 (bloque front) son nuevas.
// Uso: node scripts/validate-projects.ts [projects/<id>[/project.yaml]]   Salida: 0 todo OK, 1 algún manifiesto falla, 2 uso inválido.
// Manifiesto v4.5 (bloque front). Cada error empieza con su regla [Rn] y termina con «Cómo corregir» (especificacion.md §8). Lee schema.json, pieces.json y verbs.json de projects/.
import { readFileSync, readdirSync, existsSync, statSync, lstatSync, realpathSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import * as yaml from "js-yaml";
import { connectPlan } from "../src/lib/automations-connect-plan.ts";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PROJECTS = join(REPO, "projects");
const ID_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
export { yaml };
export const VERSION = "4.5.0";
const SCHEMA = JSON.parse(readFileSync(join(PROJECTS, "schema.json"), "utf8"));
const CATALOGO = JSON.parse(readFileSync(join(PROJECTS, "pieces.json"), "utf8"));
const VERBOS = JSON.parse(readFileSync(join(PROJECTS, "verbs.json"), "utf8"));
export const SECRETOS = /(sk-[A-Za-z0-9_-]{6,}|gh[pousr]_[A-Za-z0-9]{8,}|github_pat_[A-Za-z0-9_]{8,}|xox[abprs]-[A-Za-z0-9-]{8,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{20,}|eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]+|-----BEGIN [A-Z ]*PRIVATE KEY)/;

// --- JSON Schema (solo las palabras que usa schema.json) ---
function esquema(v, s, ruta, err) {
  if (s.$ref) esquema(v, SCHEMA.$defs[s.$ref.split("/").pop()], ruta, err);
  const t = Array.isArray(v) ? "array" : v === null ? "null" : Number.isInteger(v) ? "integer" : typeof v;
  if (s.type && s.type !== t) return err(`${ruta}: se esperaba ${s.type}, hay ${t}`);
  if ("const" in s && v !== s.const) err(`${ruta}: debe ser ${s.const}`);
  if (s.enum && !s.enum.includes(v)) err(`${ruta}: «${v}» fuera del vocabulario (${s.enum.join(", ")})`);
  if (s.pattern && t === "string" && !new RegExp(s.pattern).test(v)) err(`${ruta}: «${v}» no cumple ${s.pattern}`);
  if (s.maxLength && t === "string" && v.length > s.maxLength) err(`${ruta}: texto de ${v.length} caracteres (máximo ${s.maxLength})`);
  if (s.minimum && v < s.minimum) err(`${ruta}: menor que ${s.minimum}`);
  if (s.maximum && v > s.maximum) err(`${ruta}: mayor que ${s.maximum}`);
  if (s.items && t === "array") v.forEach((x, i) => esquema(x, s.items, `${ruta}[${i}]`, err));
  const cumple = (o) => (o.required ?? []).every((k) => k in (v ?? {})) && (!o.anyOf || o.anyOf.some(cumple)) && (!o.not || !cumple(o.not));
  if (s.oneOf && s.oneOf.filter(cumple).length !== 1)
    err(`${ruta}: debe cumplir exactamente una forma: ${s.oneOf.map((o) => o.required.join("+")).join(" | ")}`);
  if (t !== "object") return;
  for (const c of s.allOf ?? []) {
    const si = Object.entries(c.if.properties ?? {}).every(([k, x]) => v[k] === x.const) && (c.if.required ?? []).every((k) => k in v);
    const rama = si ? c.then : c.else;
    if (!rama) continue;
    for (const k of rama.required ?? []) if (!(k in v)) err(`${ruta}: falta «${k}»`);
    if (rama.not?.required?.every((k) => k in v)) err(`${ruta}: «${rama.not.required.join(", ")}» no va aquí`);
    for (const [k, x] of Object.entries(rama.properties ?? {})) if (k in v && "const" in x && v[k] !== x.const) err(`${ruta}: ${k} debe ser ${x.const}`);
  }
  for (const k of s.required ?? []) if (!(k in v)) err(`${ruta}: falta «${k}»`);
  for (const [k, x] of Object.entries(v)) {
    if (s.propertyNames) esquema(k, s.propertyNames, `${ruta}.<id ${k}>`, err);
    if (s.properties && k in s.properties) esquema(x, s.properties[k], `${ruta}.${k}`, err);
    else if (s.additionalProperties === false) err(`${ruta}: campo no permitido «${k}»`);
    else if (typeof s.additionalProperties === "object") esquema(x, s.additionalProperties, `${ruta}.${k}`, err);
  }
}

// --- Catálogo ---
const AGENTES = ["app-hermes", "app-openclaw", "app-cloudroom", "app-custom-agent"];
const PROPIAS = ["app-custom", "app-custom-agent"];
const BASES = ["app-postgres-17", "app-redis"]; // CONTRATO.md: weppa-codigo-propio-aislado las exceptúa
const catalogo = (a) => CATALOGO.items.find((i) => (a.template ? i.tipo === "plantilla" && i.id === a.template : i.tipo === "receta" && i.id === a.recipe));
const cmp = (a, b) => { const x = a.split("."), y = b.split("."); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (+x[i] || 0) - (+y[i] || 0); if (d) return d; } return 0; };
const enRango = (v, r) => r.trim().split(/\s+/).every((c) => { const [, op, n] = c.match(/^(>=|<=|>|<|=)?(.+)$/); const d = cmp(v, n); return { ">=": d >= 0, "<=": d <= 0, ">": d > 0, "<": d < 0, "=": d === 0 }[op ?? "="]; });
// R7: ningún enlace simbólico puede sacar un archivo de su carpeta ni crear un ciclo
const archivosDe = (p, raiz, err, vistos = new Set()) => {
  let real;
  try { real = realpathSync(p); } catch { err(`[R7] ${basename(p)}: enlace simbólico roto`); return []; }
  if (real !== raiz && !real.startsWith(raiz + "/")) { err(`[R7] ${basename(p)}: apunta fuera de su carpeta (enlace simbólico)`); return []; }
  if (vistos.has(real)) { err(`[R7] ${basename(p)}: enlace simbólico repetido o en ciclo`); return []; }
  vistos.add(real);
  return statSync(real).isDirectory() ? readdirSync(real).flatMap((x) => archivosDe(join(p, x), raiz, err, vistos)) : [p];
};
const dentro = (ruta, raiz) => { try { const r = realpathSync(ruta); return r.startsWith(realpathSync(raiz) + "/"); } catch { return false; } };
const AISLADAS = ["app-custom", "app-custom-agent", "app-hermes", "app-openclaw"]; // weppa-codigo-propio-aislado
const aislada = (a) => !!a && (!!a.template || AISLADAS.includes(a.recipe));
const json = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };

// --- Migración de v4.2 (v1alpha1): apiVersion, id por link y targets «a->b» → id ---
export function migrar(m) {
  if (m?.apiVersion !== "weppa.co/v1alpha1") return m;
  m.apiVersion = "weppa.co/v1alpha2";
  const ids = new Map(), usados = new Set();
  for (const l of m.spec?.links ?? []) {
    const base = `${l.from}-${l.type}-${l.to}`.replace(/_/g, "-").slice(0, 37), id = base;
    for (let i = 2; usados.has(id); i++) id = `${base}-${i}`;
    usados.add(id); l.id = id; if (!ids.has(`${l.from}->${l.to}`)) ids.set(`${l.from}->${l.to}`, id);
  }
  for (const x of [...(m.spec?.steps ?? []), ...(m.spec?.checks ?? [])]) x.target = ids.get(x.target) ?? x.target;
  return m;
}

// --- Reglas de grafo ---
function grafo(m, carpeta, err, aviso) {
  const sp = m.spec, apps = sp.apps ?? {}, autos = sp.automations ?? {}, ext = sp.externals ?? {};
  const secrets = sp.secrets ?? {}, inputs = sp.inputs ?? {}, links = sp.links ?? [], steps = sp.steps ?? [];
  const vistos = new Set();
  for (const k of [apps, autos, ext, secrets, inputs].flatMap(Object.keys)) { if (vistos.has(k)) err(`[R6] id repetido entre secciones: ${k}`); vistos.add(k); if (["owner", "external"].includes(k)) err(`[R6] id reservado: ${k}`); }
  const nodo = (id) => id in apps || id in autos || id in ext;
  const usados = new Set(), cat = {};

  // Archivos del proyecto: semillas, skills y automatizaciones
  const archivos = []; // [dueño, ruta absoluta]
  const nativas = new Set(); // semillas de apps nativas
  const rutas = [];
  for (const [id, a] of Object.entries(apps)) {
    for (const s of a.seeds ?? []) rutas.push([id, s.file, "semillas"]);
    for (const s of a.agent?.skills ?? []) rutas.push([id, s.file, "skills"]);
  }
  for (const [id, a] of Object.entries(autos)) rutas.push([id, a.code, "automatizaciones"]);
  for (const [dueno, ruta, dir] of rutas) {
    const p = resolve(carpeta, ruta);
    if (!ruta.split("/").includes(dir)) err(`[R7] ${dueno}: ${ruta} debe estar dentro de ${dir}/`);
    if (!p.startsWith(resolve(carpeta) + "/") || !existsSync(p)) { err(`[R7] ${dueno}: no existe el archivo ${ruta}`); continue; }
    if (!dentro(p, carpeta)) { err(`[R7] ${dueno}: ${ruta} apunta fuera de la carpeta del manifiesto`); continue; }
    for (const f of archivosDe(p, realpathSync(p), err)) {
      archivos.push([dueno, f]);
      // Las semillas de una app nativa (Chatwoot, Odoo, n8n…) llevan las plantillas de esa app ({{contact.name}}, {{ item.json.x }}): R41 no las mira.
      if (dir === "semillas" && apps[dueno] && !["app-custom", "app-custom-agent", "app-weppa-site"].includes(apps[dueno].recipe)) nativas.add(f);
    }
  }
  for (const [, f] of archivos) {
    if (SECRETOS.test(readFileSync(f, "utf8"))) err(`[R4] ${basename(f)}: valor de clave en un archivo del proyecto`);
    if ((json(f)?.nodes ?? []).some((n) => Object.values(n.credentials ?? {}).some((c) => c && typeof c === "object" && "data" in c))) err(`[R4] ${basename(f)}: credencial con datos en un flujo`);
  }

  // Lo que cada consumidora declara: el único conjunto válido para `as`
  const declaradas = (id) => {
    if (id in autos) return new Set(archivos.filter(([d, f]) => d === id && basename(f) === "automations.json")
      .flatMap(([, f]) => (json(f)?.automations ?? []).flatMap((x) => x.secrets ?? [])));
    const a = apps[id], c = cat[id];
    if (!c) return new Set();
    if (c.claves === "libres") return { has: (n) => /^[A-Z_][A-Z0-9_]*$/.test(n) };
    const nativas = a.recipe === "app-n8n" ? archivos.filter(([d]) => d === id)
      .flatMap(([, f]) => (json(f)?.nodes ?? []).flatMap((n) => Object.values(n.credentials ?? {}).map((x) => x?.name))) : [];
    return new Set([...c.claves, ...nativas]);
  };

  for (const [id, a] of Object.entries(apps)) {
    const c = (cat[id] = catalogo(a));
    if (!c) { err(`[R8] apps.${id}: «${a.recipe ?? a.template}» no está en el catálogo como ${a.recipe ? "receta" : "plantilla"}`); continue; }
    if (a.image && !PROPIAS.includes(a.recipe)) err(`[R9] apps.${id}: image solo con app-custom o app-custom-agent`);
    if (a.template) {
      if (a.version) err(`[R9] apps.${id}: una plantilla lleva digest, no version`);
      if (a.digest !== c.digest) err(`[R9] apps.${id}: digest ${a.digest ? "distinto del catálogo" : "obligatorio en una plantilla"}`);
    } else {
      if (a.digest) err(`[R9] apps.${id}: digest solo en plantillas`);
      if (a.version && (!c.version || !enRango(c.version, a.version))) err(`[R9] apps.${id}: versión «${a.version}» no cubre la del catálogo (${c.version ?? "sin versión"})`);
    }
    if (a.agent) {
      if (!AGENTES.includes(a.recipe)) err(`[R10] apps.${id}: bloque agent en una app que no es de agente`);
    }
  }

  // Claves: emisor
  for (const [id, s] of Object.entries(secrets)) {
    const deApp = s.issuer in apps;
    if (!deApp && !["owner", "external"].includes(s.issuer) && !(s.issuer in ext)) err(`[R14] secrets.${id}: issuer debe ser una app, un externo, external u owner`);
    if (!deApp && (s.generate || s.derive)) err(`[R14] secrets.${id}: con issuer fuera de las apps solo vale ask`);
    const quienes = [...new Set([
      ...links.filter((l) => l.type === "uses_secret" && l.to === id).map((l) => l.from),
      ...links.filter((l) => l.auth === id).map((l) => l.from),
      ...Object.entries(ext).filter(([, e]) => e.secret === id).map(([k]) => k)])];
    if (s.generate && quienes.some((q) => q !== s.issuer)) err(`[R15] secrets.${id}: una clave generada no se vuelve a mostrar: solo la consume su emisora`);
    if (s.issuer === "owner" && quienes.length > 1) err(`[R15] secrets.${id}: una clave que inventa el dueño tiene una sola consumidora`);
    const montada = links.some((l) => l.type === "uses_secret" && l.to === id && l.from === s.issuer && Array.isArray(cat[s.issuer]?.claves) && cat[s.issuer].claves.includes(l.as));
    if (deApp && montada && quienes.length > 1) err(`[R15] secrets.${id}: es clave de configuración de «${s.issuer}», Weppa no la muestra y no se comparte`);
    const d = links.filter((l) => l.type === "derive" && l.from === id);
    if (s.derive) {
      if (apps[s.issuer]?.image) err(`[R16] secrets.${id}: una imagen propia nunca recibe derive`);
      if (d.length !== 1 || d[0].to !== s.issuer) err(`[R16] secrets.${id}: derive exige un link derive hacia su issuer`);
    } else if (d.length) err(`[R16] secrets.${id}: link derive sin bloque derive`);
  }

  const usa = (from, secreto) => links.some((l) => l.type === "uses_secret" && l.from === from && l.to === secreto);
  const extremo = (id) => nodo(id) || id in inputs || id in secrets;
  for (const l of links) {
    const n = `link ${l.from}->${l.to}`;
    if (!extremo(l.from) || !extremo(l.to)) { err(`[R11] ${n}: ${extremo(l.from) ? "destino" : "origen"} no declarado`); continue; }
    if (l.as && l.type !== "uses_secret") err(`[R12] ${n}: as solo va en uses_secret`);
    if (l.permission && l.type !== "mcp") err(`[R12] ${n}: permission solo va en mcp`);
    if (["uses_secret", "reads_input", "egress", "routes", "mcp", "derive"].includes(l.type) && l.via) err(`[R12] ${n}: ${l.type} no lleva via`);
    if (["calls", "notifies"].includes(l.type) && !l.via) err(`[R12] ${n}: falta via`);
    usados.add(`nodo:${l.from}`); usados.add(`nodo:${l.to}`);
    if (l.type === "uses_secret") {
      if (!(l.to in secrets)) { err(`[R13] ${n}: la clave no existe`); continue; }
      usados.add(l.to);
      if (!(l.from in apps || l.from in autos)) { err(`[R13] ${n}: solo una app o automatización consume claves`); continue; }
      if (!l.as) err(`[R17] ${n}: uses_secret exige as`);
      else if (!declaradas(l.from).has(l.as)) err(`[R17] ${n}: as «${l.as}» no está declarado por «${l.from}»`);
      const s = secrets[l.to];
      if (s.generate && l.from !== s.issuer) aviso(`${n}: en v0 nadie puede copiar una clave generada a otra app; usa ask`);
      if (l.from !== s.issuer || !s.generate) {
        const n8n = apps[l.from]?.recipe === "app-n8n", verbo = n8n ? "create-credential" : "paste-secret";
        if (!steps.some((p) => p.do === verbo && p.target === l.id)) err(`[${n8n ? "R36" : "R18"}] ${n}: falta el paso ${verbo} con target ${l.id}`);
      }
    } else if (l.type === "reads_input") {
      if (!(l.to in inputs)) err(`[R13] ${n}: la entrada no existe`);
      usados.add(l.to);
    } else if (l.type === "derive") {
      if (!(l.from in secrets) || !(l.to in apps)) err(`[R13] ${n}: derive va de una clave a su app emisora`);
    } else if (l.type === "mcp") {
      if (!AGENTES.includes(apps[l.from]?.recipe) || !(l.to in apps)) err(`[R19] ${n}: mcp va de una app de agente a una app del proyecto`);
      if (!l.permission) err(`[R19] ${n}: mcp exige permission (view u operate)`);
    } else if (l.type === "routes") {
      if (!(inputs[l.from]?.type === "domain" || apps[l.from]?.recipe === "app-weppa-site") || !(l.to in apps)) err(`[R13] ${n}: routes va de un domain o un site a una app`);
      usados.add(l.from);
    } else {
      if (!nodo(l.from) || !nodo(l.to)) { err(`[R13] ${n}: ${l.type} une apps, automatizaciones o externos`); continue; }
      if (l.type === "egress") {
        if (!(l.to in ext)) err(`[R13] ${n}: egress solo va a externals`);
      } else if (l.to in ext) err(`[R13] ${n}: la salida a un externo es type egress`);
      if (l.via === "account-db") {
        if (!BASES.includes(apps[l.to]?.recipe)) err(`[R20] ${n}: account-db solo llega a ${BASES.join(" o ")}`);
        if (!(l.from in apps)) err(`[R20] ${n}: red interna prohibida: account-db sale de una app`);
      }
      if (l.via === "automations") {
        // Los dos extremos: uno automatización y el otro app de receta no aislada (un site solo como origen)
        if ((l.from in autos) === (l.to in autos) || !(l.from in autos || l.from in apps) || !(l.to in autos || l.to in apps)) err(`[R20] ${n}: via automations une exactamente una automatización con una app`);
        for (const e of [l.from, l.to]) if (aislada(apps[e])) err(`[R20] ${n}: red interna prohibida, «${e}» está aislada (plantilla, app propia, Hermes u OpenClaw)`);
        if (apps[l.to]?.recipe === "app-weppa-site") err(`[R20] ${n}: una automatización no entra a un site por red interna`);
      }
    }
    if (l.auth) {
      if (!["calls", "notifies", "egress"].includes(l.type)) err(`[R21] ${n}: auth solo va en calls, notifies o egress`);
      if (!(l.auth in secrets)) err(`[R21] ${n}: auth «${l.auth}» no es una entrada de secrets`);
      else {
        usados.add(l.auth);
        if (l.to in ext && ext[l.to].secret !== l.auth) err(`[R21] ${n}: auth «${l.auth}» no es la clave del externo`);
        if ((l.from in apps || l.from in autos) && l.from !== secrets[l.auth].issuer && !usa(l.from, l.auth)) err(`[R21] ${n}: «${l.from}» no declara uses_secret de «${l.auth}»`);
      }
    }
  }
  for (const e of Object.values(ext)) if (e.secret && !(e.secret in secrets)) err(`[R21] externals: la clave «${e.secret}» no existe`);

  // Marcadores
  for (const [dueno, f] of archivos) {
    for (const [marca, cuerpo] of readFileSync(f, "utf8").matchAll(/\{\{\s*((?:app|input|secret)\.[^{}]*?)\s*\}\}/g)) {
      const [tipo, ref, attr] = cuerpo.split(".");
      marcador(dueno, marca, tipo, ref, attr, basename(f));
    }
    if (!nativas.has(f)) desconocidos(readFileSync(f, "utf8"), basename(f));
  }
  for (const [id, a] of Object.entries(apps)) for (const x of Object.values(a.env ?? {})) {
    for (const [marca, cuerpo] of x.matchAll(/\{\{\s*((?:app|input|secret)\.[^{}]*?)\s*\}\}/g)) { const [tipo, ref, attr] = cuerpo.split("."); marcador(id, marca, tipo, ref, attr, `apps.${id}.env`); }
    desconocidos(x, `apps.${id}.env`);
  }
  // R41: cualquier otro marcador de la forma `{{<tipo>.<nombre>…}}` (solo letras, números y guiones; las expresiones de n8n llevan espacios o paréntesis y no cuentan)
  // (`{{<tipo>.…}}` con un tipo que no es app, input ni secret) no resuelve a nada. Nunca se mira code.dir: JSX usa llaves dobles.
  function desconocidos(texto, donde) {
    for (const [marca, tipo] of String(texto).matchAll(/\{\{\s*([a-z][\w-]*)(?:\.[\w-]+)+\s*\}\}/g).map((m) => [m[0], m[1]])) if (!["app", "input", "secret"].includes(tipo)) err(`[R41] ${donde}: marcador desconocido ${marca} (el tipo «${tipo}» no es app, input ni secret)`);
  }
  function marcador(dueno, marca, tipo, ref, attr, donde) {
      const de = links.filter((l) => l.from === dueno);
      const ok = tipo === "app" ? ref in apps && ["url", "host", "namespace", "connectionEnv"].includes(attr) && (ref === dueno || de.some((l) => l.to === ref))
        : tipo === "secret" ? ref in secrets && de.some((l) => l.auth === ref || l.to === ref)
        : tipo === "input" ? ref in inputs && de.some((l) => l.type === "reads_input" && l.to === ref) : false;
      if (!ok) err(`[R22] ${donde}: marcador ${marca} sin link declarado desde «${dueno}»`);
  }

  // Bloque front: describe cómo se construye y qué llama el front de un sitio; no lo monta nadie desde aquí.
  const NOMBRE_SECRETO = /^(SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE|CREDENTIAL)$/;
  const PUBLICA = /^(PUBLIC|PUBLISHABLE|ANON)$/;
  const PROVEEDOR = /(?<![A-Za-z0-9])(workers?|pages|d1|kv|r2|cloudflare|wrangler|vercel|netlify)(?![A-Za-z0-9])/i; // `_` y `-` separan: D1_DB cuenta
  const proveedor = (donde, t) => { if (PROVEEDOR.test(t)) err(`[R45] ${donde}: «${t}» nombra un proveedor o un servicio de proveedor`); };
  for (const [id, a] of Object.entries(apps)) {
    const f = a.front;
    if (!f) continue;
    const en = `apps.${id}.front`;
    if (a.recipe !== "app-weppa-site") err(`[R42] ${en}: el bloque front solo va en una app app-weppa-site`);
    for (const k of Object.keys(f)) proveedor(`${en}.${k}`, k);
    if (f.build) proveedor(`${en}.build`, f.build);
    if (f.output !== undefined) {
      const o = f.output, p = resolve(carpeta, o);
      if (typeof o !== "string" || !o || o.startsWith("/") || o.split("/").includes("..")) err(`[R43] ${en}.output: «${o}» debe ser una carpeta relativa que no salga del proyecto`);
      else {
        proveedor(`${en}.output`, o);
        if (existsSync(p)) { if (!dentro(p, carpeta)) err(`[R43] ${en}.output: «${o}» apunta fuera de la carpeta del manifiesto`); }
        else if (!f.build) err(`[R43] ${en}.output: «${o}» no existe y no hay build que la genere`);
      }
    } else if (f.build) err(`[R43] ${en}: build sin output; di qué carpeta se publica`);
    for (const [n, v] of Object.entries(f.variables ?? {})) {
      const t = n.split("_"), ultimo = t[t.length - 1];
      const nombre = t.some((x) => NOMBRE_SECRETO.test(x)) || (ultimo.endsWith("KEY") && !t.some((x) => PUBLICA.test(x)));
      if (nombre) err(`[R44] ${en}.variables.${n}: el nombre parece de una clave; las variables del front quedan a la vista de cualquiera`);
      if (SECRETOS.test(v)) err(`[R44] ${en}.variables.${n}: el valor parece una clave`);
      if (/\{\{\s*secret\./.test(v) || /\{\{\s*app\.[^.}]+\.connectionEnv\s*\}\}/.test(v)) err(`[R44] ${en}.variables.${n}: un marcador de clave o de conexión no va en el front`);
      proveedor(`${en}.variables.${n}`, n);
      proveedor(`${en}.variables.${n}`, v.replace(/\{\{[^{}]*\}\}/g, ""));
      desconocidos(v, `${en}.variables.${n}`);
      for (const [marca, ref, attr] of v.matchAll(/\{\{\s*app\.([^.}\s]+)\.([^{}]*?)\s*\}\}/g).map((x) => [x[0], x[1], x[2]])) {
        if (attr !== "url") err(`[R46] ${en}.variables.${n}: ${marca} solo puede ser {{app.<id>.url}}; host, namespace y conexión no van a la vista`);
        if (!Object.hasOwn(apps, ref)) err(`[R46] ${en}.variables.${n}: ${marca} nombra una app que no está en el proyecto`);
        else if (ref !== id && !links.some((l) => l.type === "calls" && l.from === id && l.to === ref)) err(`[R46] ${en}.variables.${n}: ${marca} exige un link calls de «${id}» a «${ref}»`);
      }
    }
    for (const [camino, destino] of Object.entries(f.routes ?? {})) if (!Object.hasOwn(apps, destino)) err(`[R46] ${en}.routes.${camino}: la app «${destino}» no está en el proyecto`);
  }

  // Claves de conexión: solo con el marcador connectionEnv
  for (const l of links) {
    const r = l.as?.match(/\{\{\s*app\.([^.}]+)\.connectionEnv\s*\}\}/)?.[1];
    if (r && !links.some((x) => x.from === l.from && x.to === r)) err(`[R22] link ${l.from}->${l.to}: marcador de «${r}» sin link desde «${l.from}»`);
    if (l.as && /CONNECTION_\{\{/.test(l.as)) err(`[R22] link ${l.from}->${l.to}: usa {{app.<id>.connectionEnv}}, no CONNECTION_ con namespace`);
  }
  for (const [, f] of archivos) if (/CONNECTION_\{\{/.test(readFileSync(f, "utf8"))) err(`[R22] ${basename(f)}: usa {{app.<id>.connectionEnv}}, no CONNECTION_ con namespace`);

  // Huérfanos
  for (const k of Object.keys(secrets)) if (!usados.has(k)) err(`[R23] Q5 huérfano: la clave «${k}» no la usa nadie`);
  for (const k of Object.keys(inputs)) if (!usados.has(k)) err(`[R23] Q5 huérfano: la entrada «${k}» no la usa nadie`);
  for (const k of [...Object.keys(autos), ...Object.keys(ext)]) if (!usados.has(`nodo:${k}`)) err(`[R23] Q5 huérfano: «${k}» no tiene links`);
  if (Object.keys(apps).length > 1) for (const [k, a] of Object.entries(apps)) if (!usados.has(`nodo:${k}`) && !a.agent) aviso(`[R23] la app «${k}» no se relaciona con nada`);

  // Pasos y checks
  const par = new Set(links.map((l) => l.id));
  const existe = (t) => t in apps || t in autos || par.has(t);
  // R39: cada verbo exige un tipo de destino
  function tipado(s) {
    const l = links.find((x) => x.id === s.target), a = apps[s.target], au = s.target in autos;
    const link = (tipo, extra = () => true) => (l && l.type === tipo && extra(l) ? null : `va sobre un link ${tipo}`);
    const app = (rx, que) => (a && rx.test(a.recipe ?? "") ? null : `va sobre ${que}`);
    return {
      "paste-secret": () => link("uses_secret"),
      "create-credential": () => link("uses_secret", (x) => apps[x.from]?.recipe === "app-n8n"),
      "create-webhook": () => link("notifies"),
      "connect-automations": () => (l && (l.via === "automations" || l.to in autos) ? null : "va sobre un link hacia o desde una automatización"),
      "schedule-automation": () => (au ? null : "va sobre una automatización"),
      "configure-ai": () => (au ? null : "va sobre una automatización"),
      "configure-model": () => (a && AGENTES.includes(a.recipe) ? null : "va sobre una app de agente"),
      enable: () => app(/^app-n8n$/, "una app n8n"),
      "connect-inbox": () => app(/^app-chatwoot$/, "una app Chatwoot"),
      "build-site": () => app(/^app-weppa-site$/, "una app site"),
      "deploy-code": () => (a && PROPIAS.includes(a.recipe) ? null : "va sobre una app propia"),
      "connect-domain": () => link("routes"),
    }[s.do]?.() ?? null;
  }
  const pasos = new Map();
  for (const s of steps) pasos.set(s.id, s);
  // R27: un solo espacio de ids para nodos, links, pasos y checks
  const todos = new Map();
  for (const [seccion, ids] of [["apps", Object.keys(apps)], ["automations", Object.keys(autos)], ["externals", Object.keys(ext)], ["secrets", Object.keys(secrets)], ["inputs", Object.keys(inputs)],
    ["links", links.map((l) => l.id)], ["steps", steps.map((s) => s.id)], ["checks", (sp.checks ?? []).map((c) => c.id)]])
    for (const id of ids) { if (id && todos.has(id)) err(`[R27] ${seccion}.${id}: id repetido (ya está en ${todos.get(id)})`); todos.set(id, seccion); }
  for (const s of steps) {
    const v = VERBOS.find((x) => x.do === s.do);
    if (v && v.who !== s.who) err(`[R25] step ${s.id}: ${s.do} lo hace ${v.who}, no ${s.who}`);
    if (!existe(s.target)) err(`[R25] step ${s.id}: target «${s.target}» no existe`);
    else {
      const t = tipado(s);
      if (t) err(`[R39] step ${s.id}: ${s.do} ${t}`);
    }
    if (s.do === "manual" && !s.text) err(`[R25] step ${s.id}: manual exige text`);
    for (const d of s.dependsOn ?? []) if (!pasos.has(d)) err(`[R25] step ${s.id}: dependsOn «${d}» no es un id de paso`);
  }
  for (const l of links) if (l.type === "mcp" && l.permission === "operate" && !steps.some((s) => s.do === "confirm" && s.who === "owner" && s.target === l.id))
    err(`[R40] link ${l.id}: mcp operate sin confirmación del dueño`);
  const enPasos = new Set();
  const ciclo = (id, pila) => {
    if (pila.includes(id)) { err(`[R25] ciclo entre pasos: ${[...pila, id].join(" => ")}`); return true; }
    if (enPasos.has(id)) return false;
    enPasos.add(id);
    return (pasos.get(id)?.dependsOn ?? []).some((d) => ciclo(d, [...pila, id]));
  };
  for (const id of pasos.keys()) if (ciclo(id, [])) break;
  for (const c of sp.checks ?? []) if (!existe(c.target)) err(`[R26] check ${c.id}: target «${c.target}» no existe`);
  if (!(sp.checks ?? []).some((c) => c.kind === "e2e")) err("[R26] falta el check de punta a punta");

  const bloqueos = capacidades(m, { apps, autos, links, steps, archivos, cat, carpeta, inputs, secrets }, err);

  // Orden de despliegue: calls, uses_secret, reads_input, mcp y derive ordenan (el destino va antes).
  const dep = new Map(), arista = (a, b) => { if (a !== b && (b in apps || b in autos)) (dep.get(a) ?? dep.set(a, new Set()).get(a)).add(b); };
  for (const l of links) {
    if (["calls", "mcp"].includes(l.type) && !(l.from in ext)) arista(l.from, l.to);
    if (l.type === "uses_secret") arista(l.from, secrets[l.to]?.issuer);
  }
  const estado = new Map(), orden = [];
  const visita = (x, pila) => {
    if (estado.get(x) === 2) return true;
    if (estado.get(x) === 1) { err(`[R24] Q1 ciclo de despliegue: ${[...pila.slice(pila.indexOf(x)), x].join(" => ")}`); return false; }
    estado.set(x, 1);
    for (const y of dep.get(x) ?? []) if (!visita(y, [...pila, x])) return false;
    estado.set(x, 2); orden.push(x); return true;
  };
  for (const x of [...Object.keys(apps), ...Object.keys(autos)]) if (!visita(x, [])) break;

  return { orden, bloqueos, nivel: bloqueos.length ? "v1" : "v0", egress: links.filter((l) => l.type === "egress").map((l) => `${l.from} -> ${ext[l.to]?.host}${l.auth ? ` con ${l.auth}` : ""}`) };
}

// --- v4.3: que el código, las semillas y los pasos cubran lo que se promete ---
function capacidades(m, g, err) {
  const { apps, autos, links, steps, archivos, carpeta, inputs } = g;
  const sp = m.spec, bloqueos = [], refs = new Set(), pendientes = [];
  for (const l of links) {
    refs.add(l.id);
  }
  const paso = (verbo, target) => steps.find((s) => s.do === verbo && s.target === target);

  // Semillas: clase, contenido y colecciones de sitios
  const colecciones = new Map();
  const CLASE = { "chatwoot.": "app-chatwoot", "n8n.": "app-n8n", "odoo.": "app-odoo-", "site.": "app-weppa-site" };
  for (const [id, a] of Object.entries(apps)) {
    for (const s of a.seeds ?? []) {
      const [pref, receta] = Object.entries(CLASE).find(([p]) => s.kind.startsWith(p)) ?? [];
      if (!pref || !a.recipe?.startsWith(receta)) err(`[R37] apps.${id}: la semilla ${s.kind} no es de esta app`);
      const f = resolve(carpeta, s.file);
      if (!existsSync(f) || !dentro(f, carpeta)) continue;
      if (!readFileSync(f, "utf8").trim()) err(`[R28] apps.${id}: semilla vacía ${s.file}`);
      // R29: la semilla vale por su nombre, por la ruta declarada en `file` o por la ruta desde semillas/
      for (const n of [basename(f), s.file, s.file.replace(/^\.\//, ""), s.file.slice(s.file.indexOf("semillas/"))]) refs.add(`${id}:${n}`);
      if (s.kind === "site.collections") for (const c of json(f) ?? []) colecciones.set(`${id}/${c.id}`, c);
      if (s.kind === "n8n.workflow") {
        const w = json(f), nodos = w?.nodes ?? [];
        if (!nodos.length) { err(`[R34] ${s.file}: flujo sin nodos`); continue; }
        const vistos = new Set([nodos[0].name]);
        for (const x of vistos) for (const salida of w.connections?.[x]?.main ?? []) for (const d of salida ?? []) vistos.add(d.node);
        for (const n of nodos) if (!vistos.has(n.name)) err(`[R34] ${s.file}: el nodo «${n.name}» no está conectado`);
      }
    }
    for (const s of a.agent?.skills ?? []) refs.add(`${id}:skill/${basename(dirname(s.file))}`);
    if ((a.code || a.env) && !PROPIAS.includes(a.recipe)) err(`[R35] apps.${id}: code y env solo en apps propias`);
    if (a.code) {
      if (!a.image) err(`[R35] apps.${id}: code exige image fijada por digest`);
      const d = resolve(carpeta, a.code.dir);
      if (!d.startsWith(resolve(carpeta) + "/") || !existsSync(d)) err(`[R7] apps.${id}: no existe ${a.code.dir}`);
      else { refs.add(`${id}:code`); if (!dentro(d, carpeta)) err(`[R7] apps.${id}: ${a.code.dir} apunta fuera de la carpeta del manifiesto`); else for (const f of archivosDe(d, realpathSync(d), err)) if (SECRETOS.test(readFileSync(f, "utf8"))) err(`[R4] ${basename(f)}: valor de clave en el código`); }
    }
  }
  for (const s of steps) {
    refs.add(s.id);
    if (s.do === "deploy-code" && !apps[s.target]?.code) err(`[R35] step ${s.id}: deploy-code sin code en la app`);
    if (s.do === "install-addon" && !apps[s.target]?.code && !(s.dependsOn ?? []).some((d) => steps.find((p) => p.id === d)?.do === "manual"))
      err(`[R35] step ${s.id}: install-addon sin origen: depende de un paso manual que entregue el módulo`);
    if (s.do === "enable" && s.target in autos) err(`[R33] step ${s.id}: una automatización no nace apagada; usa confirm antes del paso que la activa`);
    const runs = VERBOS.find((v) => v.do === s.do)?.runs ?? [];
    if (runs.includes("v1")) bloqueos.push(`paso ${s.id} (${s.do})`);
  }
  for (const l of links) if (l.type === "mcp") bloqueos.push(`link ${l.id}: mcp no tiene aplicador`);

  // Automatizaciones
  for (const key of Object.keys(autos)) {
    const def = archivos.find(([d, f]) => d === key && basename(f) === "automations.json");
    if (!def) { err(`[R28] ${key}: falta automations.json`); continue; }
    const dir = dirname(def[1]);
    real(m, g, key, dir, archivos.filter(([d]) => d === key).map(([, f]) => f), err);
    if (!json(def[1])) continue;
    for (const x of json(def[1])?.automations ?? []) {
      const f = join(dir, `${x.id}.mjs`), codigo = existsSync(f) ? readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, "$1") : null;
      if (codigo === null) { err(`[R28] ${key}: falta ${x.id}.mjs`); continue; }
      const pendiente = /pendiente/i.test(codigo);
      if (pendiente) { bloqueos.push(`${key}/${x.id}: código pendiente`); pendientes.push(`${key}/${x.id}`); }
      for (const s of x.steps ?? []) {
        if (pendiente) continue;
        const desde = codigo.search(new RegExp(`ctx\\.step\\(\\s*["'\`]${s.id}["'\`]`));
        if (desde < 0) { err(`[R28] ${key}/${x.id}: el paso «${s.id}» está declarado y el código no lo ejecuta`); continue; }
        const resto = codigo.slice(desde + 8), corte = resto.search(/ctx\.step\(/), cuerpo = corte < 0 ? resto : resto.slice(0, corte);
        const llamada = s.uses === "ai" ? /ctx\.ai\(/ : s.uses.startsWith("connection:") ? /ctx\.connection\(/ : s.uses === "email:account" ? /ctx\.emailAccount\(/ : s.uses.startsWith("egress:") ? /\bfetch\(/ : null;
        // La llamada vale en el paso o en una función local que el paso invoca
        const ayudantes = [...codigo.matchAll(/(?:const|let|function)\s+([A-Za-z_$][\w$]*)\s*(?:=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>|\()/g)]
          .filter((h) => llamada?.test(codigo.slice(h.index, h.index + 300).split("ctx.step(")[0])).map((h) => h[1]);
        if (llamada && !llamada.test(cuerpo) && !ayudantes.some((h) => new RegExp(`\\b${h.replace("$", "\\$")}\\s*\\(`).test(cuerpo))) err(`[R28] ${key}/${x.id}: el paso «${s.id}» usa ${s.uses} y no lo llama`);
        else refs.add(`${key}/${x.id}.${s.id}`);
      }
      const http = x.trigger?.http, site = x.trigger?.site;
      if (http?.access === "public" && /ctx\.emailAccount\(/.test(codigo)) err(`[R30] ${key}/${x.id}: ctx.emailAccount no funciona con trigger público`);
      // Firmas que genera la plataforma: nunca las pega el dueño
      const firma = site?.secret ?? (http?.access === "token" && http.source === "connection" ? http.secret : null);
      if (firma) {
        if (links.some((l) => l.type === "uses_secret" && l.from === key && l.as === firma)) err(`[R31] ${key}/${x.id}: la firma «${firma}» la genera Weppa; no va en secrets ni en uses_secret`);
        const aviso = links.find((l) => l.type === "notifies" && l.to === key && l.from in apps);
        if (!aviso || !paso("connect-automations", aviso.id)) err(`[R31] ${key}/${x.id}: falta el link notifies desde la app y su paso connect-automations`);
      }
      if (site) {
        const app = links.find((l) => l.type === "notifies" && l.to === key && apps[l.from]?.recipe === "app-weppa-site")?.from;
        if (colecciones.get(`${app}/${site.collection}`)?.access?.public !== "create") err(`[R31] ${key}/${x.id}: el sitio no declara la colección «${site.collection}» con access.public create`);
      }
      // IA
      if ((x.steps ?? []).some((s) => s.uses === "ai")) {
        const ai = links.some((l) => l.from === key && l.type === "reads_input" && inputs[l.to]?.type === "ai-provider");
        if (!ai || !paso("configure-ai", key)) err(`[R32] ${key}/${x.id}: usa IA y falta la entrada ai-provider o el paso configure-ai`);
        if (!(x.secrets ?? []).includes("AI_API_KEY")) err(`[R32] ${key}/${x.id}: usa IA y no declara AI_API_KEY en secrets`);
      }
      // Encendido: no existe «nace apagada»; el dueño confirma antes de activar
      // Primer paso que deja entrar tráfico: connect-automations (aviso desde una app), schedule-automation (cron)
      // o build-site/confirm del site (formulario público)
      const avisos = links.filter((l) => l.type === "notifies" && l.to === key).map((l) => l.id);
      const activa = x.trigger?.cron ? paso("schedule-automation", key)
        : steps.find((s) => s.do === "connect-automations" && avisos.includes(s.target));
      if (x.trigger && !x.trigger.manual) {
        const ok = paso("confirm", key);
        if (!ok) err(`[R33] ${key}/${x.id}: falta el confirm del dueño sobre «${key}»`);
        if (!activa) err(`[R33] ${key}/${x.id}: falta el paso que la activa (${x.trigger.cron ? "schedule-automation" : "connect-automations sobre su link notifies"})`);
        else {
          const antes = new Set(), sube = (s) => { for (const d of s?.dependsOn ?? []) if (!antes.has(d)) { antes.add(d); sube(steps.find((p) => p.id === d)); } };
          sube(activa);
          const usa = new Set(links.filter((l) => l.from === key && l.type === "uses_secret").map((l) => l.id));
          const previos = [ok, paso("configure-ai", key), ...steps.filter((s) => s.do === "paste-secret" && usa.has(s.target))].filter(Boolean);
          for (const p of previos) if (!antes.has(p.id)) err(`[R33] ${key}/${x.id}: «${activa.id}» activa antes de «${p.id}»`);
        }
      }
    }
    for (const l of links) if (l.from === key && l.type === "calls" && l.via === "automations" && !paso("connect-automations", l.id))
      err(`[R31] link ${l.id}: falta connect-automations para que «${key}» llame a «${l.to}»`);
  }

  // Cobertura declarada
  for (const c of sp.checks ?? []) {
    if (c.kind === "e2e" && !(c.covers ?? []).length) err(`[R29] check ${c.id}: un e2e exige covers`);
    for (const r of c.covers ?? []) if (!refs.has(r)) err(`[R29] check ${c.id}: «${r}» no existe o no está implementado${pendientes.some((p) => r.startsWith(p + ".")) ? " (su código dice «pendiente»)" : ""}`);
  }
  return bloqueos;
}

// R38: resuelve los marcadores con valores de ejemplo y pasa el validador real del repo y connectPlan
const RESUELTO = { url: (n) => `https://${n}.weppa.co`, host: (n) => `${n}.weppa.co`, namespace: (n) => n, connectionEnv: (n) => `CONNECTION_${n.toUpperCase().replaceAll("-", "_")}` };
function real(m, g, key, dir, lista, err) {
  const { apps, links, inputs } = g;
  const ns = (id) => `${id.replaceAll("_", "-")}-x1`;
  const tmp = mkdtempSync(join(tmpdir(), "r38-"));
  try {
    for (const f of lista) {
      if (dirname(f) !== dir) continue;
      writeFileSync(join(tmp, basename(f)), readFileSync(f, "utf8").replace(/\{\{\s*(app|input|secret)\.([\w-]+)(?:\.(\w+))?\s*\}\}/g, (x, t, id, at) =>
        t === "app" ? RESUELTO[at]?.(ns(id)) ?? x : t === "secret" ? "x" : ["url", "domain"].includes(inputs[id]?.type) ? "https://ejemplo.invalid/x" : "valor"));
    }
    const ia = links.some((l) => l.from === key && l.type === "reads_input" && inputs[l.to]?.type === "ai-provider");
    const args = [join(REPO, "schemas/automations/automations-validate.cjs"), tmp, "--plan", "paid", "--json", "--connections", Object.keys(apps).map(ns).join(",") || "ninguna", ...(ia ? ["--ai"] : [])];
    let salida;
    try { salida = execFileSync(process.execPath, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
    catch (e) { salida = e.stdout; }
    let r; try { r = JSON.parse(salida); } catch { return err(`[R38] ${key}: el validador real no devolvió un resultado`); }
    for (const b of r.blocks) err(`[R38] ${key} (validador real): ${b.code} en ${b.path}: ${b.message}`);
    if (r.blocks.length) return;
    const texto = readFileSync(join(tmp, "automations.json"), "utf8");
    for (const x of JSON.parse(texto).automations) {
      const origen = links.find((l) => l.type === "notifies" && l.to === key && apps[l.from])?.from;
      if (x.trigger?.http?.source !== "connection" || !origen || apps[origen].recipe === "app-weppa-site") continue;
      try { connectPlan(texto, x.id, apps[origen].recipe); } catch (e) { err(`[R38] ${key}/${x.id} (connectPlan con ${apps[origen].recipe}): ${e.message}`); }
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

// Cómo corregir cada regla
export const ARREGLO = {
  R1: "escribe los mapas en bloque, una clave por línea, y revisa la sangría.",
  R2: "compara el campo con schema.json: agrega lo que falta y quita lo que sobra.",
  R3: "usa uno de los valores listados en el error; el formato no admite otros.",
  R4: "borra el valor; declara la clave en secrets y pídela con paste-secret o create-credential.",
  R5: "quita la dirección del texto; las direcciones van en externals.<id>.host o una entrada url.",
  R6: "da un id distinto a cada app, automatización, externo, clave y entrada; no uses owner ni external.",
  R7: "crea el archivo dentro de la carpeta del manifiesto (semillas/, skills/, automatizaciones/ o codigo/), sin enlaces simbólicos.",
  R8: "usa un id de catalogo.json como recipe (receta) o template (plantilla).",
  R9: "plantilla: copia su digest del catálogo, sin version; receta: sin digest y con un rango que cubra la versión del catálogo; image solo en apps propias.",
  R10: "quita agent o usa una app de agente.",
  R11: "declara el nodo, entrada o clave, o corrige from/to.",
  R12: "calls y notifies llevan via; los demás no; as solo en uses_secret; permission solo en mcp.",
  R13: "revisa qué une cada tipo de link en la guía §5 y cambia el tipo o los extremos.",
  R14: "issuer es una app, un externo, external u owner; generate y derive solo si es una app.",
  R15: "una clave generada o de configuración solo la usa su emisora (tampoco por auth ni externals.secret); para compartirla usa ask.",
  R16: "agrega el link derive de la clave a su app emisora, o quita el bloque derive; una imagen propia usa ask.",
  R17: "as debe ser un nombre que la consumidora declara: en secrets de automations.json, en las claves del catálogo o en la credencial del flujo.",
  R18: "agrega un paso paste-secret del dueño con target igual al id de ese link uses_secret.",
  R19: "mcp va de una app de agente a otra app y lleva permission view u operate.",
  R20: "usa via public-url, o account-db solo de una app a Postgres o Redis.",
  R21: "auth es el id de una clave de secrets y quien llama la declara con un link uses_secret.",
  R22: "agrega el link que une al dueño del archivo con lo que nombra el marcador, o quita el marcador.",
  R23: "conecta lo declarado con un link (una entrada con reads_input desde quien la usa) o bórralo.",
  R24: "quita uno de los calls del ciclo; un aviso de vuelta es notifies.",
  R25: "target es un id de app, automatización o link; who según verbos.json; dependsOn son ids de pasos sin ciclos.",
  R26: "target es un id existente y debe haber al menos un check kind: e2e.",
  R27: "cambia uno de los dos ids; links, pasos y checks no repiten ids entre sí ni con los nodos.",
  R28: "cada paso de automations.json necesita ctx.step(\"<id>\", ...) en <id>.mjs, con ctx.ai, ctx.connection o fetch dentro según uses.",
  R29: "cada entrada de covers debe ser algo real: auto/automatizacion.paso, app:archivo-de-semilla (nombre o ruta de file), app:code, app:skill/nombre, id de link o id de paso. No cubras código pendiente ni inventes nombres.",
  R30: "usa otro disparador o quita el correo.",
  R31: "la firma la genera Weppa: quítala de uses_secret y agrega el link notifies o calls con su paso connect-automations.",
  R32: "agrega la entrada ai-provider, su link reads_input, el paso configure-ai y AI_API_KEY en secrets.",
  R33: "agrega confirm del dueño sobre la automatización y haz que el paso que activa dependa de él, de configure-ai y de sus paste-secret.",
  R34: "conecta todos los nodos desde el primero en connections.",
  R35: "code, env y deploy-code son de app-custom con image; install-addon depende de un paso manual que entregue el módulo.",
  R36: "en n8n usa create-credential, no paste-secret.",
  R37: "usa una semilla de la misma app (chatwoot.*, n8n.*, odoo.*, site.*).",
  R38: "corrige automations.json o el .mjs según el código de error (recetas/app-automations/guia.md) y vuelve a validar. En egress va el host sin esquema: {{app.<id>.host}}.",
  R39: "cambia target o usa el verbo que corresponde a ese destino (guía §6).",
  R41: "usa solo marcadores {{app.<id>.<url|host|namespace|connectionEnv>}}, {{input.<id>}} o {{secret.<id>}}; una URL o clave externa va como input o secret declarado.",
  R42: "quita el bloque front de esa app, o ponlo en una app con recipe: app-weppa-site.",
  R43: "output es una carpeta relativa dentro del proyecto (sin «..» ni «/» inicial); si la genera build, declara build; si no, la carpeta debe existir.",
  R44: "en front.variables van solo nombres públicos (VITE_API_URL, VITE_SUPABASE_ANON_KEY) y valores sin claves; una clave va como secret de la app, no en el front.",
  R45: "describe la construcción, la carpeta y las rutas sin nombrar Workers, Pages, D1, KV, R2 ni un proveedor: eso lo decide quien monta el proyecto.",
  R46: "declara un link calls del sitio a la app que nombra la variable, y que cada ruta de front.routes apunte a una app del proyecto.",
  R40: "agrega un paso confirm del dueño con target igual al id de ese link, o baja permission a view.",
};

function textos(v, ruta, err) {
  if (typeof v === "string") {
    v = v.replace(/\{\{[^{}]*\}\}/g, "");
    if (/\.helpUrl$/.test(ruta)) err(`[R5] ${ruta}: el catálogo público no admite enlaces de ayuda para claves`);
    if (!/(helpUrl|\.image|\.digest|\.host|\.start|\.covers\.\d+)$/.test(ruta) && /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|co|io|ai|net|org|app)\b)/i.test(v) && !/(apiVersion|metadata\.name)$/.test(ruta)) err(`[R5] ${ruta}: texto con URL`);
  } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) textos(x, `${ruta}.${k}`, err);
}

export function validar(archivo, { migrando = false } = {}) {
  const errores = [], avisos = [], err = (e) => errores.push(`${e}${/[.:]$/.test(e) ? "" : "."} Cómo corregir: ${ARREGLO[e.match(/^\[(R\d+)\]/)?.[1]] ?? "revisa la guía."}`), aviso = (e) => avisos.push(e);
  if (SECRETOS.test(readFileSync(archivo, "utf8"))) err("[R4] valor de clave en el manifiesto");
  const crudo = readFileSync(archivo, "utf8");
  crudo.split("\n").forEach((l, i) => { if (/^\s*(- |[\w-]+:\s+)\{(?!\})/.test(l)) err(`[R1] línea ${i + 1}: mapa en línea`); });
  let m; try { m = yaml.load(crudo); } catch (e) { return { errores: [`[R1] YAML: ${e.message}. Cómo corregir: ${ARREGLO.R1}`] }; }
  if (migrando) m = migrar(m);
  for (const [i, l] of (m?.spec?.links ?? []).entries()) if (!l?.id) err(`[R27] links[${i}]: falta id`);
  esquema(m, SCHEMA, "$", (e) => err(`[${/fuera del vocabulario/.test(e) ? "R3" : "R2"}] ${e}`));
  textos(m, "$", err);
  let info = {};
  if (m?.spec?.apps) try { info = grafo(m, dirname(resolve(archivo)), err, aviso); } catch (e) { err(`[R2] forma inválida, no se pudo recorrer el grafo: ${e.message}`); }
  return { errores, avisos, manifiesto: m, ...info };
}

// Un proyecto = una carpeta projects/<id>/ con su project.yaml. Mismo patrón que las recetas: id en minúsculas, números y guiones.
// project.yaml no puede ser un enlace simbólico ni salir de la raíz por su ruta real.
export function validateProject(dir, root = PROJECTS) {
  const d = resolve(dir), id = basename(d), file = join(d, "project.yaml");
  if (!existsSync(file)) return { id, ok: false, errores: [`[R7] falta project.yaml en ${id}/`], avisos: [] };
  const raiz = realpathSync(root);
  const dentroDeRaiz = (p) => realpathSync(p).startsWith(raiz + "/");
  if (lstatSync(file).isSymbolicLink() || !dentroDeRaiz(file) || !dentroDeRaiz(d))
    return { id, ok: false, errores: [`[R7] ${id}/project.yaml es un enlace simbólico o sale de ${basename(raiz)}/ por su ruta real`], avisos: [] };
  const r = validar(file);
  const errores = [...r.errores];
  if (!ID_RE.test(id)) errores.push(`[R2] la carpeta «${id}» no es un id válido (minúsculas, números y guiones, hasta 40)`);
  return { id, ok: errores.length === 0, errores, avisos: r.avisos ?? [], nivel: r.nivel, bloqueos: r.bloqueos ?? [] };
}

export function validateAll(root = PROJECTS) {
  const base = resolve(root);
  return readdirSync(base).sort().filter((x) => statSync(join(base, x)).isDirectory()).map((x) => validateProject(join(base, x), base));
}

export function main(args, root = PROJECTS) {
  if (args.includes("--version")) { console.log(VERSION); return 0; }
  if (args.length > 1 || args.some((a) => a.startsWith("-"))) { console.error("Uso: node scripts/validate-projects.ts [projects/<id>[/project.yaml]]"); return 2; }
  let lista;
  if (args.length) {
    const p = resolve(args[0]);
    if (!existsSync(p)) { console.error(`No existe ${args[0]}`); return 2; }
    const dir = statSync(p).isDirectory() ? p : dirname(p);
    if (!realpathSync(dir).startsWith(realpathSync(root) + "/")) { console.error(`${args[0]} está fuera de projects/`); return 2; }
    lista = [validateProject(dir, root)];
  } else lista = validateAll(root);
  for (const r of lista) {
    console.log(r.ok ? `OK ${r.id} · ejecutable desde ${r.nivel}` : `FALLA ${r.id}`);
    r.errores.forEach((e) => console.log(`   - ${e}`)); r.avisos.forEach((e) => console.log(`   aviso: ${e}`));
  }
  return lista.every((r) => r.ok) ? 0 : 1;
}

const esPrincipal = process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
if (esPrincipal) process.exit(main(process.argv.slice(2)));
