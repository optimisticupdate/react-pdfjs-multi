import { defineConfig } from 'tsdown';
import { transform as transformCss } from 'lightningcss';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import * as sass from 'sass';

const cssBundlePlugin = () => {
  const cssChunks = new Map<string, string>();
  const isStylesheet = (id: string) =>
    id.endsWith('.scss') || id.endsWith('.css');

  return {
    name: 'css-bundle',
    async load(id: string) {
      if (!isStylesheet(id)) return null;
      return await readFile(id, 'utf8');
    },
    async transform(code: string, id: string) {
      if (!isStylesheet(id)) return null;

      const rawCss = id.endsWith('.scss')
        ? sass.compileString(code, {
            style: 'expanded',
            loadPaths: [path.dirname(id)],
          }).css
        : code;

      const result = transformCss({
        filename: id,
        code: Buffer.from(rawCss),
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
        'pdf.worker.min.mjs'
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

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  platform: 'browser',
  target: 'es2022',
  external: ['react', 'react-dom'],
  plugins: [cssBundlePlugin(), pdfWorkerPlugin()],
});
