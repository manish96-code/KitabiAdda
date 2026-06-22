import './echo';
import '../css/app.css';

import { createRoot } from 'react-dom/client';
import { createInertiaApp, router } from '@inertiajs/react';

router.on('before', (event) => {
    if (window.Echo) {
        const socketId = window.Echo.socketId();
        if (socketId) {
            event.detail.visit.headers['X-Socket-ID'] = socketId;
        }
    }
});

createInertiaApp({
    resolve: name => {
        const pages = import.meta.glob('./pages/**/*.jsx', { eager: true });
        const page = pages[`./pages/${name}.jsx`];
        return page.default;
    },

    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});