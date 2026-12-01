const transitionDuration = 700;

export function shouldUsePageLoader({ isMainMenu, isLevelEntry }) {
    return !isMainMenu || isLevelEntry;
}

export function initPageLoader() {
    let overlay = document.querySelector('.page-loader');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'page-loader';
        overlay.hidden = true;
        overlay.setAttribute('role', 'status');
        overlay.setAttribute('aria-live', 'polite');
        overlay.innerHTML = `
            <div class="page-loader__content">
                <span class="page-loader__eyebrow">MENU UTAMA</span>
                <img src="/assets/ui/logo-pyrorescue.webp" alt="PyroRescue" width="210" height="70">
                <div class="page-loader__track" aria-hidden="true"><span class="page-loader__runner"></span></div>
                <strong>Memuat permainan...</strong>
                <span class="page-loader__hint">Menyiapkan aset dan halaman tujuan</span>
                <div class="page-loader__route" aria-hidden="true"><span>MASUK</span><span>PETA</span><span>MISI</span></div>
                <div class="page-loader__progress" aria-hidden="true"><span></span></div>
            </div>`;
        document.body.append(overlay);
    }

    let navigating = false;
    function show(title, hint, variant = 'default') {
        if (navigating) return false;
        navigating = true;
        if (title) overlay.querySelector('strong').textContent = title;
        if (hint) overlay.querySelector('.page-loader__hint').textContent = hint;
        overlay.classList.toggle('page-loader--menu', variant === 'menu');
        overlay.hidden = false;
        document.body.classList.add('is-page-loading');
        return true;
    }
    function hide() {
        navigating = false;
        overlay.hidden = true;
        overlay.classList.remove('page-loader--menu');
        document.body.classList.remove('is-page-loading');
    }
    window.addEventListener('pageshow', event => {
        if (event.persisted) hide();
    });

    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest?.('a[href]');
        if (!link || link.hasAttribute('download') || link.hasAttribute('data-no-page-loader') || (link.target && link.target !== '_self')) return;
        if (!shouldUsePageLoader({
            isMainMenu: document.body.matches('.main-menu-page'),
            isLevelEntry: link.hasAttribute('data-level-entry'),
        })) return;
        const destination = new URL(link.href, location.href);
        if (destination.origin !== location.origin || destination.protocol !== 'http:' && destination.protocol !== 'https:') return;
        if (destination.pathname === location.pathname && destination.search === location.search) return;
        event.preventDefault();
        const level = link.dataset.levelEntry;
        const title = level ? `Menuju Level ${level}...` : undefined;
        const hint = level ? 'Menyiapkan cerita dan peta misi' : undefined;
        if (show(title, hint)) window.setTimeout(() => location.assign(destination.href), level ? 180 : transitionDuration);
    });

    document.addEventListener('submit', event => {
        if (event.defaultPrevented || !event.target.matches('.auth-page form')) return;
        event.preventDefault();
        const goingToMenu = event.target.dataset.loaderDestination === 'menu';
        if (show(goingToMenu ? 'Menu utama sedang disiapkan' : undefined,
            goingToMenu ? 'Membuka peta petualanganmu' : undefined,
            goingToMenu ? 'menu' : 'default')) {
            window.setTimeout(() => HTMLFormElement.prototype.submit.call(event.target), goingToMenu ? 900 : transitionDuration);
        }
    });

    return { show, hide };
}

export async function waitForStoryImages(root, timeoutMs = 15000) {
    const images = [...root.querySelectorAll('img')];
    let timeout;
    const ready = Promise.all(images.map(image => {
        if (typeof image.decode === 'function') return image.decode().catch(() => {});
        if (image.complete) return Promise.resolve();
        return new Promise(resolve => {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
        });
    }));
    await Promise.race([
        ready,
        new Promise(resolve => { timeout = setTimeout(resolve, timeoutMs); }),
    ]);
    clearTimeout(timeout);
}
