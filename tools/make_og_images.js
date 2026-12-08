// Renders the app icons, favicon, header logo (with the name on it) (from the cut-out images/turdle-man-beard.png),
// the weekday link-preview images (icons/og-<day>.png, plus icons/og-image.png = Monday)
// and writes the weekday share pages (s/<day>.html) that point crawlers at them.
// The game's share link goes to the puzzle's weekday page, which redirects straight to the game.
//
//   node tools/make_og_images.js
//
// Needs playwright-core (npm i playwright-core) and a Chromium: set CHROME to its executable,
// or it uses Playwright's cached Chrome for Testing on macOS.
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://wills1981.github.io/turdle/';
const VERSION = 4; // bump to make crawlers refetch the images
const DAYS = [ // Monday first, as the user listed them
  ['mon', 'Monday', 'BUMS'], ['tue', 'Tuesday', 'TIT'], ['wed', 'Wednesday', 'FARTY'],
  ['thu', 'Thursday', 'GONAD'], ['fri', 'Friday', 'ARSE'], ['sat', 'Saturday', 'TWAT'], ['sun', 'Sunday', 'BALLS'],
];

// The bearded poo, cut out with a transparent background (images/turdle-man-beard.png),
// laid on the orange from the original artwork.
const FACE = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'images/turdle-man-beard.png')).toString('base64');
const ORANGE_BG = 'radial-gradient(circle at 50% 42%, #ff9a3c 0%, #fb7a1e 55%, #ee5a0f 100%)';

// A square icon: the character at `fill` of the width (smaller for maskable icons, which get cropped to a circle)
function iconHtml(size, fill, radius = 0) {
  return `<html><body style="margin:0;width:${size}px;height:${size}px;overflow:hidden">
    <div style="width:${size}px;height:${size}px;background:${ORANGE_BG};border-radius:${radius}px;display:flex;align-items:center;justify-content:center">
      <img src="${FACE}" style="width:${Math.round(size * fill)}px;height:auto;margin-top:${Math.round(size * 0.03)}px">
    </div></body></html>`;
}

const ICONS = [ // [file, size, fill]
  ['icons/icon-512-v2.png', 512, 0.86], ['icons/icon-192-v2.png', 192, 0.88], ['icons/apple-touch-icon-v2.png', 180, 0.86],
  ['icons/icon-maskable-512-v2.png', 512, 0.66], ['icons/favicon-48.png', 48, 0.96],
];

// The header logo: the character with "Turdle!" across the bottom, so the header row is free for the buttons.
// Drawn at 240px, shown at 80px (index.html).
const LOGO = 'images/turdle-logo-v2.png';
function logoHtml(size = 240) {
  return `<html><head>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap" rel="stylesheet">
    </head><body style="margin:0;width:${size}px;height:${size}px;overflow:hidden">
    <div style="position:relative;width:${size}px;height:${size}px;background:${ORANGE_BG};display:flex;justify-content:center">
      <img src="${FACE}" style="width:${Math.round(size * 0.74)}px;height:auto;margin-top:${Math.round(size * 0.02)}px;align-self:flex-start">
      <div style="position:absolute;left:0;right:0;bottom:${Math.round(size * 0.035)}px;text-align:center;font-family:Fredoka,sans-serif;font-weight:700;font-size:${Math.round(size * 0.23)}px;line-height:1;letter-spacing:1px;color:#fdf6ec;-webkit-text-stroke:${Math.round(size * 0.035)}px #3b2a1e;paint-order:stroke fill;text-shadow:0 ${Math.round(size * 0.025)}px 0 #9c3f14">Turdle!</div>
    </div></body></html>`;
}

function imageHtml(word) {
  const svg = `<div style="width:300px;height:300px;background:${ORANGE_BG};display:flex;align-items:center;justify-content:center"><img src="${FACE}" style="width:262px;margin-top:8px"></div>`;
  const tiles = [...word].map(l => `<div class="t">${l}</div>`).join('');
  return `<html><head>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito:wght@800&display=swap" rel="stylesheet">
    <style>
      body{margin:0;width:1200px;height:630px;background:#fdf6ec;font-family:Fredoka,sans-serif;display:flex;align-items:center;gap:64px;padding:0 90px;box-sizing:border-box;color:#3b2a1e}
      .logo{border-radius:64px;overflow:hidden;box-shadow:0 14px 0 #9c3f14;flex:none;width:300px;height:300px}
      h1{font-size:132px;margin:0;line-height:1}
      p{font-family:Nunito,sans-serif;font-weight:800;font-size:34px;color:#a4593a;margin:14px 0 34px;text-transform:uppercase;letter-spacing:1px}
      .row{display:flex;gap:14px}
      /* every tile in the "correct letter" colour (.tile-match) */
      .t{width:84px;height:84px;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:48px;font-weight:700;background:#1aa58a;color:#fff;border:3px solid #128069;border-bottom-width:8px}
    </style></head><body>
    <div class="logo">${svg}</div>
    <div><h1>Turdle!</h1><p>Daily word shift puzzle</p><div class="row">${tiles}</div></div>
  </body></html>`;
}

function sharePage(day, word) {
  const img = `${SITE}icons/og-${day}.png?v=${VERSION}`;
  return `<!DOCTYPE html>
<!-- Generated by tools/make_og_images.js: edit that, not this. -->
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Turdle! - Daily Puzzle Game</title>
  <meta name="description" content="A silly daily word-ladder puzzle by Rob Wills &amp; AI!">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Turdle!">
  <meta property="og:title" content="Turdle! - Daily Puzzle Game">
  <meta property="og:description" content="A silly daily word-ladder puzzle by Rob Wills &amp; AI!">
  <meta property="og:url" content="${SITE}s/${day}.html">
  <meta property="og:image" content="${img}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Turdle! poo mascot with letter tiles spelling ${word}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${img}">
  <meta http-equiv="refresh" content="0;url=../">
  <script>location.replace('../' + location.search);</script>
</head>
<body><a href="../">Play Turdle!</a></body>
</html>
`;
}

(async () => {
  const exe = process.env.CHROME || process.env.HOME +
    '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
  const browser = await chromium.launch({ executablePath: exe });
  for (const [file, size, fill] of ICONS) {
    const p = await browser.newPage({ viewport: { width: size, height: size } });
    await p.setContent(iconHtml(size, fill));
    await p.screenshot({ path: path.join(ROOT, file) });
    await p.close();
    console.log(file);
  }
  const lp = await browser.newPage({ viewport: { width: 240, height: 240 } });
  await lp.setContent(logoHtml());
  await lp.waitForLoadState('networkidle');
  await lp.evaluate(() => document.fonts.ready);
  await lp.screenshot({ path: path.join(ROOT, LOGO) });
  await lp.close();
  console.log(LOGO);
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [day, , word] of DAYS) {
    await page.setContent(imageHtml(word));
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(ROOT, `icons/og-${day}.png`) });
    if (day === 'mon') fs.copyFileSync(path.join(ROOT, 'icons/og-mon.png'), path.join(ROOT, 'icons/og-image.png'));
    fs.mkdirSync(path.join(ROOT, 's'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 's', `${day}.html`), sharePage(day, word));
    console.log(`${day}: ${word}`);
  }
  await browser.close();
})();
