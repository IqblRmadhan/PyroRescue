import '../css/splash.css';
import '../css/home-refresh.css';
import '../css/developer-refresh.css';
import '../css/page-loader.css';
import '../css/auth-refresh.css';
import '../css/menu-dashboard.css';
import '../css/music-picker.css';
import '../css/main-menu-refresh.css';
import '../css/level1-tutorial.css';
import '../css/profile.css';
import '../css/profile-refresh.css';
import '../css/certificate.css';
import '../css/site-footer.css';
import '../css/result-refresh.css';
import '../css/certificate-refresh.css';
import { initPageLoader, waitForStoryImages } from './ui/PageLoader.js';
import { initMenuMusic } from './game/audio/MenuMusic.js';
import { initPlayerPreferences } from './game/ui/PlayerPreferences.js';
import { readDebugStoryDisabled } from './game/ui/DebugStoryPreference.js';

initPlayerPreferences();

const isGamePage = Boolean(document.getElementById('game-container'));
const pageLoader = document.body.matches('.splash-page, .auth-page, .main-menu-page, .profile-page') || isGamePage
    ? initPageLoader() : null;
if (document.body.matches('.auth-page')) {
    import('./auth/AuthPassword.js').then(({ initAuthPassword }) => initAuthPassword());
}
initMenuMusic(document.querySelector('[data-menu-music-toggle]'));
if (document.body.matches('.certificate-payment-page')) {
    import('./certificates/CertificatePayment.js').then(({ initCertificatePayment }) => initCertificatePayment());
}
if (document.body.matches('.certificate-checkout-page')) {
    import('./certificates/CertificateCheckout.js').then(({ initCertificateCheckout }) => initCertificateCheckout());
}
if (document.body.matches('.main-menu-page')) {
    window.addEventListener('pageshow', event => {
        if (event.persisted) location.reload();
    });
}

const levelCarousel = document.querySelector('[data-level-carousel]');
if (levelCarousel) {
    import('./game/ui/LevelCarousel.js').then(({ initLevelCarousel }) => initLevelCarousel(levelCarousel));
}

const gamePrototype = document.querySelector('.game-prototype');

if (gamePrototype) {
    import('./game/ui/MaterialDialog.js').then(({ initMaterialDialog }) => initMaterialDialog());
    import('./game/ui/GameSettingsMenu.js').then(({ initGameSettingsMenu }) => initGameSettingsMenu());

    const hasMobileUserAgent = navigator.userAgentData?.mobile === true
        || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const hasMobileScreen = window.matchMedia('(pointer: coarse)').matches
        && Math.min(window.screen.width, window.screen.height) <= 1024;
    const updateLayoutMode = () => {
        const isMobileMode = hasMobileUserAgent
            || hasMobileScreen
            || window.innerWidth <= 900;
        gamePrototype.classList.toggle('game-mobile', isMobileMode);
    };

    updateLayoutMode();
    window.addEventListener('resize', updateLayoutMode);
    window.visualViewport?.addEventListener('resize', updateLayoutMode);
}

if (isGamePage) {
    let gameReady = false;
    let resolveGameReady;
    const gameReadyPromise = new Promise((resolve) => { resolveGameReady = resolve; });
    const waitForGameReady = () => Promise.race([
        gameReadyPromise,
        new Promise((resolve) => window.setTimeout(resolve, 15000)),
    ]);
    const beginGameEntry = (gamePage) => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            || document.documentElement.classList.contains('pref-reduced-motion');
        document.body.classList.add('game-after-story-entering');
        gamePage.classList.add('game-entering');
        window.setTimeout(() => {
            gamePage.classList.remove('game-entering');
            document.body.classList.remove('game-after-story-entering');
            window.dispatchEvent(new Event('pyro:story-transition-complete'));
        }, reducedMotion ? 0 : 1600);
    };

    window.addEventListener('pyro:game-ready', () => {
        gameReady = true;
        resolveGameReady();
        requestAnimationFrame(() => requestAnimationFrame(() => pageLoader.hide()));
    }, { once: true });
    window.addEventListener('pyro:game-load-error', () => {
        resolveGameReady();
        pageLoader.hide();
    }, { once: true });
    const startGame = (() => {
        let gameModule;

        return ({ showLoader = true } = {}) => {
            const levelNumber = document.getElementById('game-container').dataset.level;
            const gamePage = document.getElementById('prototype-page');
            if (showLoader) {
                pageLoader.show(`Memuat Level ${levelNumber}...`, 'Menyiapkan peta, karakter, dan animasi');
            } else {
                pageLoader.hide();
            }
            gameModule ??= import('./game/main.js').catch(error => {
                console.error('Game tidak dapat dimuat.', error);
                resolveGameReady();
                pageLoader.hide();
                document.getElementById('game-container').textContent = 'Game gagal dimuat. Muat ulang halaman untuk mencoba lagi.';
            });

            return gameModule;
        };
    })();

    const storyElement = document.getElementById('level-story');
    const gameContainer = document.getElementById('game-container');
    const skipDisabledAdminStory = gameContainer?.dataset.debugAdmin === 'true'
        && readDebugStoryDisabled();

    if (storyElement && skipDisabledAdminStory) {
        storyElement.hidden = true;
        document.getElementById('prototype-page').removeAttribute('inert');
        startGame();
    } else if (storyElement) {
        import('./game/ui/StoryIntro.js')
            .then(({ default: StoryIntro }) => {
                storyElement.classList.add('story-entering');
                pageLoader.hide();
                storyElement.removeAttribute('inert');
                new StoryIntro(storyElement, {
                    beforeComplete: () => {
                        if (gameReady) return undefined;
                        startGame({ showLoader: true });
                        return waitForGameReady().finally(() => pageLoader.hide());
                    },
                    onComplete: () => beginGameEntry(document.getElementById('prototype-page')),
                });
                // Gambar Story dan Phaser boleh dimuat di belakang layar. Kontrol Story
                // tidak perlu menunggu seluruh aset selesai agar tetap langsung responsif.
                void waitForStoryImages(storyElement);
                startGame({ showLoader: false });
            }).catch(error => {
                console.error('Cerita pembuka tidak dapat dimuat.', error);
                pageLoader.hide();
                storyElement.hidden = true;
                document.getElementById('prototype-page').removeAttribute('inert');
                startGame();
            });
    } else {
        startGame();
    }
}
