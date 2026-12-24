// Plan de conexión de una automatización (#2424): parte pura de automations-connect, sin kube ni auth, para que el validador de Projects (#8773) la cargue.
import { HttpError } from "./http-error.ts";

const SECRET_KEY = /^[A-Z_][A-Z0-9_]*$/;
const ODOO_RECIPE = /^app-odoo-(?:17|18|19|20)$/;
// Los mismos patrones que `trigger.http.odoo` en schemas/automations/1.json (#4292): solo identificadores, sin comillas,
// espacios ni `;`. Se vuelven a comprobar aquí porque automations.json se lee del ConfigMap tal como está.
const ODOO_MODEL = /^[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+$/;
const ODOO_NAME = /^[a-z][a-z0-9_]*$/;
const ODOO_ON = ["create", "create_or_write", "state_set"] as const;

export type ConnectKind = "chatwoot" | "odoo";

/** Qué eventos de Odoo llaman al webhook: `trigger.http.odoo` (#4292). Sin él, cualquier alta o cambio de un contacto. */
export interface OdooTrigger {
  model: string;
  on: (typeof ODOO_ON)[number];
  /** Solo con `on: "state_set"`: dispara cuando `field` pasa a `value`. */
  field?: string;
  value?: string;
}
export const ODOO_DEFAULT: OdooTrigger = { model: "res.partner", on: "create_or_write" };

export interface ConnectPlan {
  kind: ConnectKind;
  /** Clave del Secret: `trigger.http.secret`, el nombre que el runtime lee del entorno. */
  secretKey: string;
  /** Los ids de las OTRAS automatizaciones de automations.json: su Secret no puede ser el de esta (#2533). */
  others: string[];
  /** Solo con `kind: "odoo"`: el modelo y el evento que instala el guion. */
  odoo?: OdooTrigger;
}

export const fail = (message: string) => new HttpError(422, message, "automations_connect_unsupported");

/**
 * Lo que la automatización permite instalar. Sin efectos si no cuadra: 422. `targetRecipe` sale de la etiqueta del
 * namespace, no del agente.
 */
export function connectPlan(automationsJson: string | undefined, automation: string, targetRecipe: string): ConnectPlan {
  let doc: unknown;
  try { doc = JSON.parse(automationsJson ?? ""); } catch { throw fail("No pudimos leer automations.json de Automatizaciones."); }
  const list = (doc as { automations?: unknown } | null)?.automations;
  const found = Array.isArray(list) ? list.find((a) => (a as { id?: unknown } | null)?.id === automation) as Record<string, unknown> | undefined : undefined;
  if (!found) throw new HttpError(404, "Esa automatización no está en automations.json.", "automations_not_found");
  const trigger = found.trigger as { http?: Record<string, unknown> } | undefined;
  const http = trigger?.http;
  if (!http || http.source !== "connection" || http.access !== "token") {
    throw fail("La automatización tiene que recibir eventos de una app conectada: `trigger.http` con `source: \"connection\"` y `access: \"token\"`.");
  }
  const secretKey = http.secret;
  const declared = Array.isArray(found.secrets) && found.secrets.includes(secretKey);
  if (typeof secretKey !== "string" || !SECRET_KEY.test(secretKey) || !declared) {
    throw fail("`trigger.http.secret` tiene que ser un nombre en mayúsculas declarado en `secrets`.");
  }
  const auth = http.auth ?? "token";
  const others = (list as { id?: unknown }[]).map((a) => a?.id).filter((id): id is string => typeof id === "string" && id !== automation);
  if (auth === "chatwoot_hmac" && targetRecipe === "app-chatwoot") return { kind: "chatwoot", secretKey, others };
  if (auth === "token" && ODOO_RECIPE.test(targetRecipe)) return { kind: "odoo", secretKey, others, odoo: odooTrigger(http.odoo) };
  throw fail("Esa conexión no instala el secreto: `chatwoot_hmac` es para Chatwoot y `token`, para Odoo 17 a 20.");
}

/** `trigger.http.odoo` validado, o el valor por omisión. Cualquier otra forma: 422 antes de tocar la otra app. */
export function odooTrigger(raw: unknown): OdooTrigger {
  if (raw === undefined) return ODOO_DEFAULT;
  const o = (typeof raw === "object" && raw !== null && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const known = Object.keys(o).every((k) => ["model", "on", "field", "value"].includes(k));
  const on = ODOO_ON.find((v) => v === o.on);
  const stateSet = on === "state_set";
  const named = (v: unknown) => typeof v === "string" && v.length <= 64 && ODOO_NAME.test(v);
  const ok = known && on && typeof o.model === "string" && o.model.length <= 128 && ODOO_MODEL.test(o.model)
    && (stateSet ? named(o.field) && named(o.value) : o.field === undefined && o.value === undefined);
  if (!ok) throw fail("`trigger.http.odoo` no es válido: `model` (p. ej. `sale.order`), `on` (`create`, `create_or_write` o `state_set`) y, con `state_set`, `field` y `value`.");
  return stateSet ? { model: o.model as string, on, field: o.field as string, value: o.value as string } : { model: o.model as string, on };
}
