import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';

interface UseCatalogScrollRestoreProps {
    currentPage: number;
    isLoading: boolean;
    isUpdatingURLRef: React.MutableRefObject<boolean>;
}

interface ScrollTarget {
    url: string;
    position: number;
}

export function useCatalogScrollRestore({
    currentPage,
    isLoading,
    isUpdatingURLRef,
}: UseCatalogScrollRestoreProps) {
    const query = useSearchParams().toString();
    const catalogUrl = `/catalog${query ? `?${query}` : ''}`;
    const [target, setTarget] = useState<ScrollTarget | null>(null);
    const previousPageRef = useRef(currentPage);

    // Позиция сохраняется при переходе в карточку товара и используется один раз.
    const readScrollTarget = useCallback((url: string) => {
        try {
            const returnUrl = sessionStorage.getItem('catalogScrollReturnUrl');
            const savedPosition = sessionStorage.getItem('catalogScrollPosition');
            const position = savedPosition !== null ? Number(savedPosition) : NaN;
            const hasTarget = returnUrl === url && Number.isFinite(position) && position >= 0;

            sessionStorage.removeItem('catalogScrollReturnUrl');
            sessionStorage.removeItem('catalogScrollPosition');
            sessionStorage.removeItem('catalogDisableRestore');
            sessionStorage.setItem('catalogReturnUrl', url);

            if (hasTarget) {
                setTarget({ url, position });
            } else {
                setTarget(previous => previous?.url === url ? previous : null);
            }
            return hasTarget;
        } catch (error) {
            console.warn('Не удалось восстановить позицию прокрутки:', error);
            setTarget(null);
            return false;
        }
    }, []);

    useEffect(() => {
        readScrollTarget(catalogUrl);
    }, [catalogUrl, readScrollTarget]);

    useEffect(() => {
        previousPageRef.current = currentPage;
    }, [currentPage]);

    useEffect(() => {
        const handleProductLinkClick = (event: MouseEvent) => {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
                event.metaKey || event.shiftKey || event.altKey) return;
            if (!(event.target instanceof Element)) return;

            const link = event.target.closest('a[href]');
            if (!(link instanceof HTMLAnchorElement) ||
                (link.target && link.target !== '_self') || link.hasAttribute('download')) return;

            const destination = new URL(link.href);
            if (destination.origin !== window.location.origin ||
                !destination.pathname.startsWith('/product/')) return;

            try {
                const search = new URLSearchParams(window.location.search).toString();
                const url = `/catalog${search ? `?${search}` : ''}`;
                sessionStorage.setItem('catalogReturnUrl', url);
                sessionStorage.setItem('catalogScrollPosition', window.scrollY.toString());
                sessionStorage.setItem('catalogScrollReturnUrl', url);
            } catch (error) {
                console.warn('Не удалось сохранить позицию прокрутки:', error);
            }
        };

        document.addEventListener('click', handleProductLinkClick, true);
        return () => document.removeEventListener('click', handleProductLinkClick, true);
    }, []);

    useEffect(() => {
        const handlePopState = () => {
            isUpdatingURLRef.current = false;
            if (window.location.pathname.replace(/\/$/, '') !== '/catalog') return;

            const params = new URLSearchParams(window.location.search);
            const query = params.toString();
            const url = `/catalog${query ? `?${query}` : ''}`;
            const hasTarget = readScrollTarget(url);
            const page = Number(params.get('page') || 1);
            if (!hasTarget && page < previousPageRef.current) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [isUpdatingURLRef, readScrollTarget]);

    // Ограничиваем ожидание, даже если запрос каталога или отрисовка задержались.
    useEffect(() => {
        if (!target) return;
        const timeout = setTimeout(() => setTarget(null), 3000);
        return () => clearTimeout(timeout);
    }, [target]);

    useEffect(() => {
        if (!target || target.url !== catalogUrl || isLoading) return;

        const frame = requestAnimationFrame(() => {
            window.scrollTo({ top: target.position, behavior: 'instant' });
            setTarget(null);
        });
        return () => cancelAnimationFrame(frame);
    }, [target, catalogUrl, isLoading]);

    const clearScrollPosition = useCallback(() => {
        setTarget(null);
        try {
            sessionStorage.removeItem('catalogScrollPosition');
            sessionStorage.removeItem('catalogScrollReturnUrl');
            sessionStorage.removeItem('catalogDisableRestore');
            sessionStorage.removeItem('catalogReturnUrl');
        } catch (error) {
            console.warn('Не удалось очистить позицию прокрутки:', error);
        }
    }, []);

    return {
        isRestoringScroll: target !== null && target.url === catalogUrl,
        clearScrollPosition,
    };
}
