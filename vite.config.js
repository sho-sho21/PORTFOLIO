import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  base: '/PORTFOLIO/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        work: resolve(__dirname, 'work.html'),
        dossier: resolve(__dirname, 'dossier.html'),
        shoshoAsu: resolve(__dirname, 'work/shosho-asu.html'),
        rbpMegoforex: resolve(__dirname, 'work/rbp-megoforex.html'),
        amarysHygge: resolve(__dirname, 'work/amarys-hygge.html'),
        laxmiEent: resolve(__dirname, 'work/laxmi-eent.html'),
        totoInfotainment: resolve(__dirname, 'work/toto-infotainment.html'),
        tfps: resolve(__dirname, 'work/tfps.html'),
      },
    },
  },
});
