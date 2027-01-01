import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const key = loadEnv(mode, process.cwd()).VITE_SUPABASE_PUBLISHABLE_KEY ?? '';
  // Una clave secreta en el paquete público salta toda la RLS. No se imprime el valor.
  if (!key.startsWith('sb_publishable_')) {
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY debe empezar por sb_publishable_. No se construye.');
  }
  return {};
});
