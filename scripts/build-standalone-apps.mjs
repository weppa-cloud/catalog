import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateProject, yaml } from './validate-projects.ts';

export function buildStandaloneApps(apps, pieces) {
  const byId = new Map(pieces.map((piece) => [piece.id, piece]));
  const tmp = mkdtempSync(join(tmpdir(), 'weppa-catalog-'));
  try {
    return apps.map(({id, title, outcome}) => {
      if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id)) throw new Error(`ID inválido: ${id}`);
      const piece = byId.get(id);
      if (!piece || !['receta', 'plantilla'].includes(piece.tipo)) throw new Error(`Pieza desconocida: ${id}`);
      const fromRecipe = piece.tipo === 'receta';
      const app = fromRecipe ? {recipe: id} : {template: id, digest: piece.digest};
      const manifest = {
        apiVersion: 'weppa.co/v1alpha2',
        kind: 'Project',
        metadata: {
          name: `weppa.solo-${id.replace(/^app-/, '')}`,
          version: '1.0.0',
          card: {
            outcome: outcome ?? piece.para.slice(0, 120).trim(),
            use_when: 'Solo necesitas esta app, o quieres sumarla a un proyecto que ya tienes',
          },
        },
        spec: {
          apps: {app},
          links: [],
          steps: [{id: 'probar', who: 'owner', target: 'app', do: 'test', text: 'Abrir la app y hacer una prueba corta'}],
          checks: [
            {id: 'abre', kind: 'ready', target: 'app', expect: 'La app abre en su dirección'},
            {id: 'usar', kind: 'e2e', target: 'app', expect: 'La prueba del dueño funciona tras reiniciar la app', covers: ['probar']},
          ],
        },
      };
      const bytes = yaml.dump(manifest, {forceQuotes: true, lineWidth: -1});
      const dir = join(tmp, id);
      mkdirSync(dir);
      writeFileSync(join(dir, 'project.yaml'), bytes);
      const result = validateProject(dir, tmp);
      if (!result.ok) throw new Error(`${id}: ${result.errores.join('\n')}`);
      return {id, title, origin: fromRecipe ? 'weppa-recipe' : 'community-template', manifest, bytes, nivel: result.nivel};
    });
  } finally {
    rmSync(tmp, {recursive: true});
  }
}
