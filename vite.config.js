import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import path from 'path'
import { fileURLToPath, URL } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vuetify({ autoImport: false }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // In test mode, redirect @auth0/auth0-vue to a lightweight mock so
      // components share the same Vue instance as the test environment.
      ...(process.env.VITEST ? {
        '@auth0/auth0-vue': path.resolve(__dirname, 'tests/unit/__mocks__/auth0-vue.js'),
        'tiptap': path.resolve(__dirname, 'tests/unit/__mocks__/tiptap.js'),
        'tiptap-extensions': path.resolve(__dirname, 'tests/unit/__mocks__/tiptap-extensions.js'),
      } : {}),
    },
    extensions: ['.js', '.json', '.jsx', '.mjs', '.ts', '.tsx', '.vue']
  },
  server: {
    port: 8080,
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        ws: true
      }
    }
  },
  define: {
    'process.env': {},
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/]
    }
  },
  optimizeDeps: {
    // In test mode: exclude vue (prevent duplicate instances between Vite ESM and
    // Node CJS), exclude axios (browser optimizer externalizes util/stream which
    // axios/form-data need). Let Node.js load them from CJS directly so all
    // packages share the same module instances.
    include: process.env.VITEST
      ? ['vue-router', 'vuetify', 'luxon']
      : ['vue', 'vue-router', 'vuetify', 'luxon', 'axios']
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['tests/unit/setup.js'],
    include: ['tests/unit/**/*.spec.js'],
    // Node 16 has a V8 bug with ArrayBuffer BackingStore in multi-threaded mode.
    // Single-threaded mode avoids the crash. Upgrade to Node 18+ to remove this.
    threads: false,
    server: {
      deps: {
        inline: ['vuetify'],
      },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '**/*.spec.js',
      ]
    }
  }
})
