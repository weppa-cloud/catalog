import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateAll, VERSION, yaml } from './validate-projects.ts';

import { agentReference, buildAgentPage } from './build-agent-page.mjs';
import { buildStandaloneApps } from './build-standalone-apps.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const projects = join(root, 'projects');
const output = join(root, 'generated');
const mode = process.argv.slice(2);
if (mode.length > 1 || (mode.length && mode[0] !== '--check')) {
  throw new Error('Uso: node scripts/build-catalog.mjs [--check]');
}

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

function inventory(path, relative = '') {
  return readdirSync(path).sort().flatMap((name) => {
    const file = join(path, name);
    const entry = relative + name;
    const stat = lstatSync(file);
    if (stat.isDirectory()) return inventory(file, entry + '/');
    if (!stat.isFile()) throw new Error(`Archivo no regular: ${entry}`);
    const bytes = readFileSync(file);
    return [{ path: entry, bytes: bytes.length, sha256: hash(bytes) }];
  });
}

const visualsPath = 'assets/visuals.json';
const visuals = JSON.parse(readFileSync(join(root, visualsPath), 'utf8'));

// Cómo se lee cada acción de un paso; el sitio y el visor muestran este texto.
const stepText = JSON.parse(readFileSync(join(root, 'assets/steps.json'), 'utf8'));
for (const [id, icon] of Object.entries(visuals.icons)) {
  const paths = [`assets/icons/${id}.svg`, `assets/icons/${id}.png`];
  if (!paths.includes(icon.path) || hash(readFileSync(join(root, icon.path))) !== icon.sha256) {
    throw new Error(`Logo inválido: ${id}`);
  }
}
// La familia de cada pieza depende de su receta o plantilla, no de la ficha.
const families = JSON.parse(readFileSync(join(root, 'assets/families.json'), 'utf8'));
// Ids de piezas y conexiones ya publicados: renombrar o quitar uno exige editar este archivo.
const lockedIds = JSON.parse(readFileSync(join(root, 'assets/ids.json'), 'utf8'));
const DRAWN = ['calls', 'notifies', 'egress', 'mcp'];

function buildGraph(id, title, spec) {
  const texts = web[id] ?? {};
  const apps = Object.entries(spec.apps ?? {});
  const automations = Object.keys(spec.automations ?? {});
  const solo = apps.length + automations.length === 1;
  const links = spec.links ?? [];
  const piece = (pieceId, family, extra) => {
    if (!Object.hasOwn(visuals.families, family) && family !== 'externo') throw new Error(`Familia inválida: ${id} ${pieceId}`);
    const domain = links.find((link) => link.type === 'routes' && link.to === pieceId)?.from;
    return {id: pieceId, family, name: texts.nodes?.[pieceId]?.name ?? (solo ? title : pieceId), ...extra, ...(domain && {domainInput: domain})};
  };
  const pieceList = [
    ...apps.map(([pieceId, {recipe, template}]) => {
      // Solo la app propia no dice qué es la pieza: ahí la ficha puede declararlo.
      const declared = texts.nodes?.[pieceId]?.family;
      if (declared && recipe !== 'app-custom') throw new Error(`assets/web.json: ${id} ${pieceId} toma la familia de su receta`);
      const family = declared ?? families[recipe ?? template];
      if (!family) throw new Error(`Receta sin familia en assets/families.json: ${recipe ?? template}`);
      return piece(pieceId, family, recipe ? {recipe} : {template});
    }),
    ...automations.map((pieceId) => piece(pieceId, 'auto', {})),
    ...Object.entries(spec.externals ?? {}).map(([pieceId, {host}]) => ({id: pieceId, family: 'externo', name: texts.externals?.[pieceId] ?? host, host})),
  ];
  const known = new Set(pieceList.map((one) => one.id));
  const drawn = links.filter((link) => DRAWN.includes(link.type));
  const connections = drawn.map(({id: linkId, from, to, type, via}) => {
    const purpose = texts.links?.[linkId];
    if (!linkId || !known.has(from) || !known.has(to)) throw new Error(`Conexión inválida: ${id} ${linkId}`);
    if (typeof purpose !== 'string' || !purpose.trim()) throw new Error(`Falta web.links.${linkId} en ${id}`);
    return {id: linkId, from, to, type, ...(via && {via}), purpose};
  });
  const extra = Object.keys(texts.links ?? {}).filter((linkId) => !drawn.some((link) => link.id === linkId));
  if (extra.length) throw new Error(`assets/web.json: ${id} no tiene las conexiones ${extra}`);
  const current = {pieces: [...known], connections: connections.map((one) => one.id)};
  if (JSON.stringify(current) !== JSON.stringify(lockedIds[id])) {
    throw new Error(`Los ids de ${id} no coinciden con assets/ids.json. No renombres ids publicados. Actual: ${JSON.stringify(current)}`);
  }
  return {schemaVersion: '0.1-draft', pieces: pieceList, connections};
}

for (const [id, card] of Object.entries(visuals.cards)) {
  for (const {family, icon} of Object.values(card.nodes)) {
    if (!Object.hasOwn(visuals.families, family) || (icon !== null && !Object.hasOwn(visuals.icons, icon))) {
      throw new Error(`Referencia visual inválida: ${id}`);
    }
  }
}

const appIds = ['standalone-apps.json', 'candidates.json']
  .flatMap((path) => JSON.parse(readFileSync(join(root, path), 'utf8')).map(({id}) => id));
const usedLetters = new Set();
for (const id of new Set([...appIds, ...Object.keys(visuals.letters)])) {
  const letters = visuals.letters[id];
  if (!appIds.includes(id) || !/^[A-Z][a-z0-9]$/.test(letters) || usedLetters.has(letters.toLowerCase())) {
    throw new Error(`Letras faltantes, sobrantes o repetidas: ${id}`);
  }
  usedLetters.add(letters.toLowerCase());
}

const sourceFiles = inventory(projects);
const pieces = sourceFiles.filter(({path}) => ['schema.json', 'pieces.json', 'verbs.json'].includes(path));
const results = validateAll(projects);
const invalid = results.filter(({ok}) => !ok);
if (invalid.length) throw new Error(invalid.map(({id, errores}) => `${id}: ${errores.join(', ')}`).join('\n'));

const projectCards = JSON.parse(readFileSync(join(root, 'project-cards.json'), 'utf8'));
if (JSON.stringify(Object.keys(projectCards).sort()) !== JSON.stringify(results.map(({id}) => id).sort())) {
  throw new Error('Cada paquete de projects/ debe tener su ficha editorial');
}
// Contenido editorial y SEO (content/<id>.json). Opcional; las reglas están en CONTRIBUTING.md.
const contentDir = join(root, 'content');
const content = Object.fromEntries(readdirSync(contentDir).map((name) => {
  if (!name.endsWith('.json')) throw new Error(`Contenido no reconocido: ${name}`);
  return [name.slice(0, -5), JSON.parse(readFileSync(join(contentDir, name), 'utf8'))];
}));
const slugs = new Set();
const titles = new Set();
const text = (value) => typeof value === 'string' && value.trim() !== '';
for (const [id, {slug, title, description, body, useCases, faq, ...extra}] of Object.entries(content)) {
  const fail = (reason) => { throw new Error(`content/${id}.json: ${reason}`); };
  if (Object.keys(extra).length) fail(`campos desconocidos: ${Object.keys(extra)}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? '') || slugs.has(slug)) fail('slug inválido o repetido');
  if (!text(title) || title.length < 20 || title.length > 60 || titles.has(title)) fail('title: 20 a 60 caracteres, sin repetir');
  if (!text(description) || description.length < 70 || description.length > 160) fail('description: 70 a 160 caracteres');
  if (!body?.length || !body.every(text)) fail('body: al menos un párrafo');
  if (!(useCases?.length >= 2) || !useCases.every(text)) fail('useCases: al menos dos');
  if (!(faq?.length >= 3) || !faq.every(({question, answer}) => text(question) && text(answer))) fail('faq: al menos tres preguntas con respuesta');
  slugs.add(slug);
  titles.add(title);
}

// Presentación en la web (assets/web.json): perfiles, filtros, orden, categoría y nombres de las piezas.
const web = JSON.parse(readFileSync(join(root, 'assets/web.json'), 'utf8'));

const names = new Set();
const SIZES = ['cero', 'lite', 'pro', 'max', 'ultra'];
function detail({id, nivel, path, manifest, files, title, knownIssue, requirements, certification, origin = 'project-manifest'}) {
  const {apiVersion, metadata, spec} = manifest;
  const card = id;
  if (names.has(metadata.name)) throw new Error(`Nombre de manifiesto repetido: ${metadata.name}`);
  names.add(metadata.name);
  const sha256 = hash(JSON.stringify({files}));
  const evidencePath = `evidence/${id}-${metadata.version}.md`;
  if (certification && (knownIssue || certification.version !== metadata.version || certification.sha256 !== sha256)) {
    throw new Error(`La certificación no corresponde al paquete publicado: ${id}`);
  }
  if (certification && !lstatSync(join(root, evidencePath)).isFile()) {
    throw new Error(`La evidencia no es un archivo: ${evidencePath}`);
  }
  const parts = Object.keys(spec.apps ?? {}).length + Object.keys(spec.automations ?? {}).length;
  const graph = buildGraph(id, title, spec);
  return {
    id,
    title,
    ...(content[id] && {seo: content[id]}),
    ...(web[id] && {web: web[id]}),
    categories: (() => {
      const list = web[id]?.categories ?? [];
      if (list.length > 1) throw new Error(`Una sola categoría por ficha: ${id}`);
      return list;
    })(),
    ...agentReference(id, origin === 'project-manifest' ? `«${title}»` : title),
    ...(knownIssue && {knownIssue}),
    ...(requirements && {requirements}),
    origin,
    manifestValidation: 'passed',
    verification: certification ? 'certified' : 'not-established',
    verificationLabel: knownIssue ? 'Con un error conocido' : (certification ? 'Certificada' : 'Sin certificación'),
    kind: parts > 1 ? 'project' : 'app',
    outcome: metadata.card.outcome,
    useWhen: metadata.card.use_when,
    minimumManifestLevel: nivel,
    certification: certification ? {...certification, evidencePath} : null,
    visuals: {nodes: Object.fromEntries(graph.pieces.filter((one) => one.family !== 'externo')
      .map((one) => [one.id, {family: one.family, icon: Object.hasOwn(visuals.icons, one.recipe ?? one.template ?? '') ? one.recipe ?? one.template : null}]))},
    graph,
    // El mayor tamaño mínimo de sus apps; si ninguna lo declara, null.
    recommendedEngine: Object.values(spec.apps ?? {})
      .map((app) => app.size?.min ?? piecesData.items.find((piece) => piece.id === (app.recipe ?? app.template))?.minSize)
      .reduce((top, size) => SIZES.indexOf(size) > SIZES.indexOf(top) ? size : top, null),
    manifest: {
      name: metadata.name, version: metadata.version, apiVersion,
      formatVersion: VERSION, path, sha256, piecesSha256: hash(JSON.stringify(pieces)), files,
    },
    inputs: spec.inputs ?? {},
    secretNames: Object.keys(spec.secrets ?? {}),
    apps: Object.entries(spec.apps ?? {}).map(([id, {recipe, template, version}]) => ({id, recipe, template, version})),
    automations: Object.keys(spec.automations ?? {}),
    externals: spec.externals ?? {},
    links: spec.links ?? [],
    steps: (spec.steps ?? []).flatMap(({id: stepId, who, do: action, text, target, dependsOn}) => {
      if (!stepText[action]) throw new Error(`Paso sin texto en assets/steps.json: ${action}`);
      // web.json puede reescribir un paso o quitarlo (null) sin tocar el paquete publicado.
      const override = web[card]?.steps?.[stepId];
      if (override === null) return [];
      // Los pasos del dueño se leen como los escribió el manifiesto; los demás, con la frase de su acción.
      const own = override ?? (who === 'owner' ? text : undefined);
      return [{id: stepId, who, action, text: own ?? stepText[action], target, dependsOn}];
    }),
    checks: (spec.checks ?? []).map((check) => ({...check, expect: web[card]?.checks?.[check.id] ?? check.expect})),
  };
}

const piecesData = JSON.parse(readFileSync(join(projects, 'pieces.json'), 'utf8'));
const appList = JSON.parse(readFileSync(join(root, 'standalone-apps.json'), 'utf8'));
const standaloneApps = buildStandaloneApps(appList, piecesData.items);
const details = [
  ...results.map(({id, nivel}) => {
    const path = `projects/${id}/project.yaml`;
    const prefix = id + '/';
    const files = sourceFiles.filter(({path}) => path.startsWith(prefix))
      .map((file) => ({...file, path: file.path.slice(prefix.length)}));
    const card = projectCards[id];
    if (typeof card.title !== 'string' || !card.title.trim() || card.title === id) {
      throw new Error(`Falta un título público: ${id}`);
    }
    return detail({id, nivel, path, ...card, manifest: yaml.load(readFileSync(join(root, path), 'utf8')), files});
  }),
  ...standaloneApps.map((app) => detail({
    ...app,
    path: `generated/manifests/${app.id}/project.yaml`,
    files: [{path: 'project.yaml', bytes: Buffer.byteLength(app.bytes), sha256: hash(app.bytes)}],
  })),
];
for (const [id, {nodes = {}}] of Object.entries(web)) {
  const item = details.find((one) => one.id === id);
  if (!item && !JSON.parse(readFileSync(join(root, 'candidates.json'), 'utf8')).some((one) => one.id === id)) throw new Error(`assets/web.json: no existe ${id}`);
  const unknown = Object.keys(nodes).filter((node) => !item?.visuals?.nodes?.[node]);
  if (unknown.length) throw new Error(`assets/web.json: ${id} no tiene las piezas ${unknown}`);
}
const staleIds = Object.keys(lockedIds).filter((id) => !details.some((item) => item.id === id));
if (staleIds.length) throw new Error(`assets/ids.json: fichas que ya no existen: ${staleIds}`);
const orphan = Object.keys(content).filter((id) => !details.some((item) => item.id === id));
if (orphan.length) throw new Error(`Contenido sin ficha: ${orphan.join(', ')}`);

const index = details.map(({id, title, kind, outcome, useWhen, origin, manifestValidation, verification, verificationLabel, knownIssue, certification, agentUrl, agentPath, agentPrompt, categories}) => ({
  id, title, kind, outcome, useWhen, origin, manifestValidation, verification, verificationLabel, knownIssue, ...(certification && {certification}), agentUrl, agentPath, agentPrompt, categories, detail: `items/${id}.json`,
}));
const candidates = JSON.parse(readFileSync(join(root, 'candidates.json'), 'utf8'))
  .map((candidate) => ({...candidate, categories: web[candidate.id]?.categories ?? [], visuals: visuals.cards[candidate.id] ?? null}));
const publishedIds = new Set(index.map(({id}) => id));
if (publishedIds.size !== index.length) throw new Error('ID de ficha repetido');
for (const candidate of candidates) {
  if (publishedIds.has(candidate.id)) throw new Error(`Ficha repetida: ${candidate.id}`);
  publishedIds.add(candidate.id);
}
const entries = new Map([
  ['index.json', JSON.stringify({schemaVersion: '0.1-draft', pieces, visuals: visualsPath, items: index, candidates}, null, 2) + '\n'],
  ...details.map((item) => [`items/${item.id}.json`, JSON.stringify(item, null, 2) + '\n']),
  ...details.map((item) => [item.agentPath.replace(/^generated\//, ''), buildAgentPage(item)]),
  ...standaloneApps.map(({id, bytes}) => [`manifests/${id}/project.yaml`, bytes]),
]);

if (mode[0] === '--check') {
  const files = inventory(output).map(({path}) => path).sort();
  if (JSON.stringify(files) !== JSON.stringify([...entries.keys()].sort())) {
    throw new Error('Hay archivos generados faltantes o sobrantes');
  }
}

for (const [path, bytes] of entries) {
  const dest = join(output, path);
  if (mode[0] === '--check') {
    if (readFileSync(dest, 'utf8') !== bytes) throw new Error(`Regenera ${path}`);
  } else {
    mkdirSync(dirname(dest), {recursive: true});
    writeFileSync(dest, bytes);
  }
}
const readmePath = join(root, 'README.md');
const readme = readFileSync(readmePath, 'utf8');
const catalogCountStart = '<!-- catalog-count:start -->';
const catalogCountEnd = '<!-- catalog-count:end -->';
const catalogCountPattern = /<!-- catalog-count:start -->[\s\S]*?<!-- catalog-count:end -->/;
if (!catalogCountPattern.test(readme)) throw new Error('Falta el bloque generado del README');
const projectCount = index.filter(({kind}) => kind === 'project').length;
const updatedReadme = readme.replace(catalogCountPattern,
  [catalogCountStart, `Manifiestos: ${index.length} (${projectCount} proyectos y ${index.length - projectCount} apps). Apps candidatas: ${candidates.length}.`, catalogCountEnd].join('\n'));
if (mode[0] === '--check') {
  if (updatedReadme !== readme) throw new Error('Regenera el README');
} else if (updatedReadme !== readme) {
  writeFileSync(readmePath, updatedReadme);
}
console.log(`${details.length} fichas · ${projectCount} Projects`);
