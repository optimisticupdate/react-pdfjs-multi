import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  const base = process.env.BASE_PATH ?? '/';

  return {
    base,
    plugins: [react()],
  };
});
