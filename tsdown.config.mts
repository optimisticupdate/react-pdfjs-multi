import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { Features, transform as transformCss } from 'lightningcss';
import { defineConfig } from 'tsdown';

const cssBundlePlugin = () => {
  const cssChunks = new Map<string, string>();
  const isStylesheet = (id: string) => id.endsWith('.css');

  return {
    name: 'css-bundle',
    async load(id: string) {
      if (!isStylesheet(id)) return null;
      return await readFile(id, 'utf8');
    },
    async transform(code: string, id: string) {
      if (!isStylesheet(id)) return null;

      const result = transformCss({
        filename: id,
        code: Buffer.from(code),
        include: Features.Nesting,
        minify: true,
      });

      cssChunks.set(id, result.code.toString());

      return {
        code: '',
        map: { mappings: '' },
        moduleSideEffects: true,
      };
    },
    generateBundle() {
      if (cssChunks.size === 0) return;
      const bundledCss = Array.from(cssChunks.values()).join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'react-pdfjs-multi.css',
        source: bundledCss,
      });
    },
  };
};

const pdfWorkerPlugin = () => {
  let emitted = false;

  return {
    name: 'pdfjs-worker',
    async generateBundle() {
      if (emitted) return;
      emitted = true;

      const workerPath = path.join(
        process.cwd(),
        'node_modules',
        'pdfjs-dist',
        'build',
        'pdf.worker.min.mjs',
      );
      const source = await readFile(workerPath);

      this.emitFile({
        type: 'asset',
        fileName: 'pdf.worker.min.mjs',
        source,
      });
    },
  };
};

const assetsPlugin = () => {
  let emitted = false;

  return {
    name: 'assets-bundle',
    async generateBundle() {
      if (emitted) return;
      emitted = true;

      const assetsDir = path.join(process.cwd(), 'src', 'assets');

      let entries: Awaited<ReturnType<typeof readdir>> = [];
      try {
        entries = await readdir(assetsDir, { withFileTypes: true });
      } catch {
        return;
      }

      await Promise.all(
        entries
          .filter((entry) => entry.isFile())
          .map(async (entry) => {
            const source = await readFile(path.join(assetsDir, entry.name));
            this.emitFile({
              type: 'asset',
              fileName: `assets/${entry.name}`,
              source,
            });
          }),
      );
    },
  };
};

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: false,
  sourcemap: true,
  clean: true,
  platform: 'browser',
  target: 'es2022',
  external: ['react', 'react-dom'],
  alias: {
    '@': path.join(process.cwd(), 'src'),
  },
  plugins: [cssBundlePlugin(), assetsPlugin(), pdfWorkerPlugin()],
});
