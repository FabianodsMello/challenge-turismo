// O three.js sozinho passa de 500 kB minificado (~150 kB com gzip): o aviso de tamanho do Vite sobe para 1,2 MB.
// BASE: a raiz do site. "/" num domínio próprio; "/nome-do-repo/" no endereço github.io (o deploy passa a variável).
import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.BASE || '/',
  build: { chunkSizeWarningLimit: 1200 },
});
