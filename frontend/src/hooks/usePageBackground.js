import { useEffect } from 'react';

/**
 * Sets document.body[data-page] on mount so CSS can apply
 * the correct real Bangalore historical photo background for each page.
 * Cleans up on unmount.
 */
export default function usePageBackground(pageName) {
    useEffect(() => {
        document.body.setAttribute('data-page', pageName);
        return () => document.body.removeAttribute('data-page');
    }, [pageName]);
}
