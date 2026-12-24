// Error HTTP con código estable. Vive aquí (y no en tenancy) para que un script lo cargue sin arrastrar auth ni kube (#8773).
import type { UpgradeOffer } from "./billing/upgrade";

export class HttpError extends Error {
  status: number;
  /** Código estable en inglés que acompaña al mensaje en español (AGENTS 33). Opcional. */
  code?: string;
  /** #8459: la negativa se resuelve pagando; el servidor lo decide y `errorResponse` lo manda como `upgrade`. */
  upgrade?: UpgradeOffer;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    if (code) this.code = code;
  }
}
