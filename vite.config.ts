// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
      protocolImports: true,
    }),
  ],
  resolve: {
    alias: {
      // Directs the broken WebTorrent crypto and server-only DHT networking imports safely into our local empty shield file
      './mse.js': path.resolve(__dirname, 'src/emptyShim.ts'),
      '../util/crypto.js': path.resolve(__dirname, 'src/emptyShim.ts'),
      'bittorrent-dht': path.resolve(__dirname, 'src/emptyShim.ts')
    }
  },
  build: {
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    outDir: 'dist',
    assetsDir: 'assets',
    commonjsOptions: {
      transformMixedEsModules: true,
    }
  }
});
