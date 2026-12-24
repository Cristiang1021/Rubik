import { defineConfig } from 'vite';

const allowedHosts = ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.io'];

export default defineConfig({
  server: { allowedHosts },
  preview: { allowedHosts },
  build: {
    // Three.js queda aislado en su propio chunk asíncrono para no bloquear el primer renderizado.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three/ },
            { name: 'motion', test: /node_modules[\\/](gsap|lenis)/ }
          ]
        }
      }
    }
  }
});
