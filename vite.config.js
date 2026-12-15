import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Vite como pré-compilador: os fontes (.tsx/.ts) ficam em resources/ e o build sai em public/.
 * Dentro do Docker, public/ é o volume public-volume (o Nginx monta o mesmo volume e serve).
 * Uma entrada por view.
 */
const VIEWS = ['index', 'login', 'users', 'profile', 'picture', 'addresses', 'courses', 'enrollment', 'search', 'chat']

// No modo HMR (container nodevitehmr), /api e /socket.io vão para o Nginx (mesma origem: o cookie funciona)
const PROXY_TARGET = process.env.VITE_PROXY_TARGET || 'http://localhost:8080'

export default defineConfig({
    root: 'resources',
    publicDir: 'public_static',
    plugins: [react()],
    build: {
        outDir: '../public',
        emptyOutDir: true,
        rollupOptions: {
            input: Object.fromEntries(VIEWS.map((view) => [view, `resources/${view}.html`]))
        }
    },
    server: {
        host: true,
        port: 5173,
        proxy: {
            '/api': { target: PROXY_TARGET, changeOrigin: false },
            '/socket.io': { target: PROXY_TARGET, ws: true }
        }
    }
})
