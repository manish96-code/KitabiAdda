import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { bunny } from 'laravel-vite-plugin/fonts';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';
import os from 'os';

const hasHerdOrValet = () => {
    const home = os.homedir();
    return fs.existsSync(path.resolve(home, 'Library/Application Support/Herd/config/valet')) ||
           fs.existsSync(path.resolve(home, '.config/herd/config/valet')) ||
           fs.existsSync(path.resolve(home, '.config/valet')) ||
           fs.existsSync(path.resolve(home, '.valet'));
};

const isTlsSupported = hasHerdOrValet();
const devHost = isTlsSupported ? 'kitabiadda.test' : 'localhost';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
            detectTls: isTlsSupported ? 'kitabiadda.test' : false,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        react(),
        tailwindcss(),
    ],
    server: {
        host: devHost,
        hmr: {
            host: devHost,
        },
        watch: {
            usePolling: true,
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
