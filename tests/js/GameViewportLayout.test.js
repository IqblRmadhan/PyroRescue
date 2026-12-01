import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const chromeCandidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
].filter(Boolean);
const chromePath = chromeCandidates.find(existsSync);

function readMetric(html, name) {
    const match = html.match(new RegExp(`data-${name}="([^"]*)"`));
    assert.ok(match, `metric ${name} is available`);
    return match[1];
}

function measureGameViewport(width, height, { debug = false } = {}) {
    const temporaryDirectory = mkdtempSync(path.join(tmpdir(), 'pyrorescue-viewport-'));
    const htmlPath = path.join(temporaryDirectory, 'viewport.html');
    const appCss = pathToFileURL(path.resolve('resources/css/app.css')).href;
    const tutorialCss = pathToFileURL(path.resolve('resources/css/level1-tutorial.css')).href;
    const profilePath = path.join(temporaryDirectory, 'chrome-profile');

    writeFileSync(htmlPath, `<!doctype html>
        <html><head>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <link rel="stylesheet" href="${appCss}">
            <link rel="stylesheet" href="${tutorialCss}">
        </head><body class="game-prototype game-workspace game-scale-80${debug ? ' game-has-debug' : ''}">
            <div class="prototype-page">
                <main class="game-layout">
                    <section class="game-area wood-frame"><div id="game-container"></div></section>
                    <aside class="game-panel wood-frame">
                        <header class="game-panel__context"><div><strong>Tepi Sungai Terbakar</strong></div><div><strong>Python · Variabel</strong></div></header>
                        <aside class="movement-command-card"><strong>Perintah Jalan</strong><div><code>atas(n)</code><code>bawah(n)</code><code>kiri(n)</code><code>kanan(n)</code></div></aside>
                        <section class="mission-card"><div><h2>Challenge</h2><ul class="target-list"><li>Target misi</li></ul></div></section>
                        <div class="panel-content">
                            <div class="code-editor-wrapper"><div class="code-editor-screen"></div></div>
                            <div class="game-buttons"><button class="game-action-button">Run</button></div>
                            <button class="game-guide-button">Baca Materi</button>
                        </div>
                    </aside>
                </main>
                <footer class="game-tutorial-footer"><button class="game-tutorial-open">Cara Bermain</button></footer>
                ${debug ? `<footer class="game-debug-footer">
                    <span>Debug Level 1</span>
                    <div><button>Nonaktifkan Cerita</button><button>Berikutnya</button><button>Jawab</button></div>
                </footer>` : ''}
            </div>
            <output id="metrics"></output>
            <script>
                const metrics = document.getElementById('metrics');
                const scrolling = document.scrollingElement;
                metrics.dataset.innerWidth = window.innerWidth;
                metrics.dataset.innerHeight = window.innerHeight;
                metrics.dataset.scrollHeight = scrolling.scrollHeight;
                metrics.dataset.overflowY = getComputedStyle(document.body).overflowY;
                metrics.dataset.footerBottom = Math.ceil(document.querySelector('.game-tutorial-footer').getBoundingClientRect().bottom);
                metrics.dataset.footerTop = Math.floor(document.querySelector('.game-tutorial-footer').getBoundingClientRect().top);
                metrics.dataset.layoutBottom = Math.ceil(document.querySelector('.game-layout').getBoundingClientRect().bottom);
                metrics.dataset.areaBottom = Math.ceil(document.querySelector('.game-area').getBoundingClientRect().bottom);
                metrics.dataset.layoutAlign = getComputedStyle(document.querySelector('.game-layout')).alignItems;
                metrics.dataset.panelHeight = getComputedStyle(document.querySelector('.game-panel')).height;
                const wrapper = document.querySelector('.code-editor-wrapper');
                const screen = document.querySelector('.code-editor-screen');
                const wrapperRect = wrapper.getBoundingClientRect();
                const screenRect = screen.getBoundingClientRect();
                metrics.dataset.wrapperWidth = Math.round(wrapperRect.width);
                metrics.dataset.wrapperHeight = Math.round(wrapperRect.height);
                metrics.dataset.screenTopInset = Math.round(screenRect.top - wrapperRect.top);
                metrics.dataset.screenLeftInset = Math.round(screenRect.left - wrapperRect.left);
                metrics.dataset.editorBottom = Math.ceil(wrapperRect.bottom);
                metrics.dataset.buttonsTop = Math.floor(document.querySelector('.game-buttons').getBoundingClientRect().top);
                metrics.dataset.panelBottom = Math.ceil(document.querySelector('.game-panel').getBoundingClientRect().bottom);
                metrics.dataset.debugFooterBottom = Math.ceil(document.querySelector('.game-debug-footer')?.getBoundingClientRect().bottom ?? 0);
            </script>
        </body></html>`);

    try {
        const html = execFileSync(chromePath, [
            '--headless=new',
            '--disable-gpu',
            '--no-sandbox',
            `--user-data-dir=${profilePath}`,
            `--window-size=${width},${height}`,
            '--dump-dom',
            pathToFileURL(htmlPath).href,
        ], { encoding: 'utf8', timeout: 20_000 });

        return {
            innerWidth: Number(readMetric(html, 'inner-width')),
            innerHeight: Number(readMetric(html, 'inner-height')),
            scrollHeight: Number(readMetric(html, 'scroll-height')),
            overflowY: readMetric(html, 'overflow-y'),
            footerBottom: Number(readMetric(html, 'footer-bottom')),
            footerTop: Number(readMetric(html, 'footer-top')),
            layoutBottom: Number(readMetric(html, 'layout-bottom')),
            areaBottom: Number(readMetric(html, 'area-bottom')),
            layoutAlign: readMetric(html, 'layout-align'),
            panelHeight: readMetric(html, 'panel-height'),
            wrapperWidth: Number(readMetric(html, 'wrapper-width')),
            wrapperHeight: Number(readMetric(html, 'wrapper-height')),
            screenTopInset: Number(readMetric(html, 'screen-top-inset')),
            screenLeftInset: Number(readMetric(html, 'screen-left-inset')),
            editorBottom: Number(readMetric(html, 'editor-bottom')),
            buttonsTop: Number(readMetric(html, 'buttons-top')),
            panelBottom: Number(readMetric(html, 'panel-bottom')),
            debugFooterBottom: Number(readMetric(html, 'debug-footer-bottom')),
        };
    } finally {
        rmSync(temporaryDirectory, { recursive: true, force: true });
    }
}

test('desktop game fills common laptop viewports without page scrolling', { skip: !chromePath }, () => {
    for (const viewport of [[1366, 768], [1920, 1080]]) {
        const metrics = measureGameViewport(...viewport);
        assert.ok(metrics.innerWidth >= 901);
        assert.equal(metrics.overflowY, 'hidden');
        assert.ok(metrics.scrollHeight <= metrics.innerHeight);
        assert.ok(metrics.footerBottom <= metrics.innerHeight);
        assert.ok(metrics.layoutBottom >= metrics.footerTop - 12, 'area game memakai ruang sampai footer');
        assert.ok(metrics.areaBottom >= metrics.footerTop - 12, 'peta memakai tinggi area game yang tersedia');
        assert.ok(metrics.panelBottom >= metrics.footerTop - 12, 'panel PyroPad memakai tinggi area game yang tersedia');
        assert.ok(metrics.wrapperWidth > 0);
        assert.ok(metrics.wrapperHeight > 0);
        assert.ok(
            Math.abs((metrics.wrapperWidth / metrics.wrapperHeight) - 1.5) < 0.05,
            `PyroPad frame keeps its 3:2 ratio, received ${metrics.wrapperWidth}x${metrics.wrapperHeight}`,
        );
        assert.ok(metrics.screenTopInset > 0);
        assert.ok(metrics.screenLeftInset > 0);
    }
});

test('short laptop viewport keeps PyroPad clear of controls in debug mode', { skip: !chromePath }, () => {
    const metrics = measureGameViewport(1600, 720, { debug: true });

    assert.ok(metrics.innerWidth >= 901);
    assert.ok(metrics.editorBottom <= metrics.buttonsTop, `PyroPad must not cover the action buttons: ${JSON.stringify(metrics)}`);
    assert.ok(metrics.panelBottom <= metrics.innerHeight, 'game panel must stay inside the viewport');
    assert.ok(metrics.debugFooterBottom <= metrics.innerHeight, 'debug controls must stay inside the viewport');
    assert.ok(
        Math.abs((metrics.wrapperWidth / metrics.wrapperHeight) - 1.5) < 0.05,
        `PyroPad frame keeps its 3:2 ratio, received ${metrics.wrapperWidth}x${metrics.wrapperHeight}`,
    );
});

test('mobile game keeps its vertical scrolling layout', { skip: !chromePath }, () => {
    const metrics = measureGameViewport(800, 900);

    assert.ok(metrics.innerWidth <= 900);
    assert.notEqual(metrics.overflowY, 'hidden');
});
