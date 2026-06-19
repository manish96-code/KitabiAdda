import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';

export default function usePageLoading() {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const removeStart = router.on('start', (event) => {
            // Skip showing full-page loader or locking scroll if the request preserves scroll (background/inline update)
            if (event.detail.visit.preserveScroll) {
                return;
            }
            setLoading(true);
        });
        const removeFinish = router.on('finish', (event) => {
            setLoading(false);
        });

        return () => {
            removeStart();
            removeFinish();
        };
    }, []);

    useEffect(() => {
        if (loading) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [loading]);

    return loading;
}
