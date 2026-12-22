import { defineConfig } from 'vite'
import { serviceWorker } from './tools/service-worker.mjs'

export default defineConfig({ base: './', plugins: [serviceWorker()] })
