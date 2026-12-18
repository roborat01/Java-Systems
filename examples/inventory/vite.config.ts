import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'INVENTORY_');
  const proxy = { '/api': env.INVENTORY_API_TARGET || 'http://127.0.0.1:8088' };
  return {
    server: { port: 5175, strictPort: true, proxy },
    preview: { port: 4175, strictPort: true, proxy },
  };
});
