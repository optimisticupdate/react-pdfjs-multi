import { defineConfig } from 'tsdown';
import postcss from 'rollup-plugin-postcss';
import postcssUrl from 'postcss-url';
import postcssPresetEnv from 'postcss-preset-env';
import cssnano from 'cssnano';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  platform: 'browser',
  target: 'es2022',
  external: ['react', 'react-dom'],
  plugins: [
    postcss({
      plugins: [postcssUrl({ url: 'inline' }), postcssPresetEnv(), cssnano()],
      extract: 'react-pdfjs-multi.css',
    }),
  ],
});
