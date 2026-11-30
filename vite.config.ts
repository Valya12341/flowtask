import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({ plugins: [react()], base: '/flowtask/', test: { environment: 'jsdom', exclude: ['tests/**', 'node_modules/**'] } })
