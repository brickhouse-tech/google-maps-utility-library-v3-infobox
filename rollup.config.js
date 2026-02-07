import terser from '@rollup/plugin-terser';

const banner = `/**
 * @license
 * InfoBox - A Google Maps JavaScript API V3 InfoBox
 * https://github.com/brickhouse-tech/google-maps-utility-library-v3-infobox
 * Apache License 2.0
 */`;

export default [
  // ESM build
  {
    input: 'src/infobox.js',
    output: {
      file: 'dist/infobox.esm.js',
      format: 'esm',
      sourcemap: true,
      banner
    }
  },
  // UMD build (for browsers)
  {
    input: 'src/infobox.js',
    output: {
      file: 'dist/infobox.js',
      format: 'umd',
      name: 'InfoBox',
      sourcemap: true,
      banner,
      exports: 'named',
      globals: {}
    }
  },
  // Minified UMD build
  {
    input: 'src/infobox.js',
    output: {
      file: 'dist/infobox.min.js',
      format: 'umd',
      name: 'InfoBox',
      sourcemap: true,
      banner,
      exports: 'named',
      globals: {}
    },
    plugins: [terser()]
  }
];
