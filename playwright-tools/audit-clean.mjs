import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const expected = [
  ['/blog/iptv-buffering.html', "IPTV Buffering? Checks for Fire TV & Smart TVs | LoopMint"],
  ['/blog/iptv-epg-not-working.html', "IPTV EPG Not Working? Missing TV Guide Checks | LoopMint"],
  ['/blog/m3u-vs-xtream-codes.html', "M3U vs Xtream Codes: IPTV Setup Details Explained | LoopMint"],
  ['/blog/renew-iptv-subscription.html', 'Renew Your IPTV Subscription: Steps & Expiry Help | LoopMint'],
  ["/blog/iptv-smarters-pro-setup.html","IPTV Smarters Pro Setup: Download & Login Help | LoopMint"],
  ["/blog/tivimate-setup.html","TiviMate Setup: Playlists, Login & Premium | LoopMint"],
  ["/blog/smartone-iptv-setup-activation.html","SmartOne IPTV Setup & Activation: Playlist Help | LoopMint"],
  ["/blog/bob-player-setup-activation.html","BOB Player Setup & Activation: Playlist Help | LoopMint"],
  ["/blog/set-iptv-setup-activation.html","SET IPTV Setup & Activation: Add Your Playlist | LoopMint"],
  ['/', 'IPTV in Ireland | Live TV, Plans & Free Trial | LoopMint'],
  ['/guides.html', 'Viewing & Setup Help Guides | LoopMint'],
  ['/setup.html', 'Device Setup Guides | LoopMint'],
  ['/trial-checklist.html', 'IPTV Free Trial: What to Test in 24 Hours | LoopMint'],
  ['/blog/', 'IPTV Guides for Ireland | Setup, Trials & Prices | LoopMint'],
  ['/blog/uk-live-tv-trial-guide.html', 'UK Live TV Trial Guide: Devices, Plans & Prices | LoopMint'],
  ['/blog/where-loopmint-is-available.html', 'LoopMint IPTV in Ireland and Worldwide | Trials & Plans'],
  ['/blog/live-tv-app-vs-service.html', 'IPTV Player Activation: IBO, BOB & Setup Help | LoopMint'],
  ['/blog/how-we-review.html', 'How We Review Live TV Services | LoopMint Blog'],
  ['/best-iptv-service-in-ireland/', 'Best IPTV Service in Ireland? 12 Buyer Checks | LoopMint'],
  ['/blog/what-is-iptv.html', 'What Is IPTV and How Does It Work? | LoopMint'],
  ['/blog/iptv-subscription-cost.html', 'How Much Is IPTV per Month? Prices & Renewals | LoopMint'],
  ['/blog/live-sports-without-cable.html', 'Watch Live Sports Without Cable: A Practical Checklist | LoopMint'],
  ['/blog/iptv-fire-tv-setup.html', 'How to Set Up IPTV on Fire TV or Fire Stick | LoopMint'],
  ['/blog/iptv-mag-box-setup.html', 'MAG IPTV Activation: MAC Address & Portal Setup | LoopMint'],
  ['/blog/iptv-smart-tv-setup.html', 'How to Set Up IPTV on a Smart TV | LoopMint'],
  ['/blog/movies-series-streaming.html', 'Movies & Series Streaming: Titles, Subtitles & Playback | LoopMint'],
  ['/blog/iptv-vs-sling-tv.html', 'IPTV vs Sling TV: Channels, Screens & Plan Terms | LoopMint'],
  ['/blog/ibo-player-setup-activation.html', 'IBO Player Setup & Activation: Playlist Help | LoopMint'],
  ["/blog/belfast-iptv-trial.html", "Trying IPTV in Belfast: what to check with LoopMint | LoopMint"],
  ["/blog/bundesliga-tv-ireland.html", "Where to watch the Bundesliga in Ireland this weekend | LoopMint"],
  ["/blog/family-tv-controls.html", "Set up a LoopMint screen for children or older relatives | LoopMint"],
  ["/blog/film-night-ireland.html", "Plan an Irish film night before adding another subscription | LoopMint"],
  ["/blog/iptv-device-choice-ireland.html", "Which IPTV device should you use for a LoopMint trial? | LoopMint"],
  ["/blog/iptv-evening-test-shared-flat.html", "An IPTV trial for a student flat in Ireland | LoopMint"],
  ["/blog/iptv-iphone-ipad-android.html", "Taking a LoopMint trial on iPhone, iPad or Android | LoopMint"],
  ["/blog/iptv-multiple-devices-ireland.html", "Two televisions, one household: choosing a LoopMint plan | LoopMint"],
  ["/blog/iptv-provider-check-ireland.html", "Comparing IPTV providers in Ireland: what to ask LoopMint in writing | LoopMint"],
  ["/blog/iptv-windows-mac-projector.html", "A Windows or Mac IPTV setup that also works on a projector | LoopMint"],
  ["/blog/irish-sport-tv-fixture-check.html", "GAA, rugby and European football on Irish TV: find the right fixture | LoopMint"],
  ["/blog/loopmint-trial-ireland.html", "A 24-hour LoopMint trial in Ireland, from first message to decision | LoopMint"],
  ["/blog/mls-ireland-live-replays.html", "How to watch MLS live or on replay in Ireland | LoopMint"],
  ["/blog/premier-league-tv-ireland.html", "Which channel has my Premier League match in Ireland? | LoopMint"],
  ["/blog/real-housewives-london-ireland.html", "Where to watch The Real Housewives of London in Ireland | LoopMint"],
  ["/blog/rural-broadband-holiday-home-iptv.html", "Will IPTV work on rural broadband or at your holiday home? | LoopMint"],
  ["/blog/saudi-pro-league-ireland.html", "Where Irish fans can find a Saudi Pro League live match | LoopMint"],
  ["/blog/serie-a-tv-ireland.html", "Watching Serie A in Ireland for one match or a full season | LoopMint"],
  ["/blog/sports-replays-ireland.html", "Fight nights, racing and golf: planning live TV and replays in Ireland | LoopMint"],
  ["/blog/switch-tv-bundle-ireland.html", "Leaving a TV bundle in Ireland? Price the broadband first | LoopMint"],
  ['/privacy.html', 'Privacy Notice | LoopMint'],
  ['/terms.html', 'Trial and Plan Terms | LoopMint'],
  ['/refunds.html', 'Refund Policy | LoopMint']
];
const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  for (const [pathname, title] of expected) {
    const page = await browser.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:5500/') ? route.continue() : route.abort());
    const response = await page.goto(`http://127.0.0.1:5500${pathname}`, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200, pathname);
    await page.waitForLoadState('load');
    const offerClose = page.getByRole('button', { name: 'Close year-end offer' });
    if (await offerClose.isVisible()) await offerClose.click();
    const seo = await page.evaluate(() => ({
      title: document.title,
      lang: document.documentElement.lang,
      description: document.querySelector('meta[name="description"]')?.content,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      ogUrl: document.querySelector('meta[property="og:url"]')?.content,
      ogImage: document.querySelector('meta[property="og:image"]')?.content,
      twitterImage: document.querySelector('meta[name="twitter:image"]')?.content,
      h1Count: document.querySelectorAll('h1').length,
      jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(x => JSON.parse(x.textContent)),
      hasCountryFaq: document.body.textContent.includes('Is LoopMint available in my country?'),
      correctedRate: document.body.textContent.includes('€5.56 monthly equivalent')
    }));
    assert.equal(seo.title, title);
    assert.equal(seo.lang, 'en');
    assert.ok(seo.description.length > 80 && seo.description.length < 170);
    assert.equal(seo.canonical, `https://loopmint.net${pathname === '/' ? '/' : pathname}`);
    assert.equal(seo.ogUrl, seo.canonical);
    assert.ok(seo.ogImage.startsWith('https://loopmint.net/assets/'));
    assert.ok(seo.twitterImage.startsWith('https://loopmint.net/assets/'));
    assert.equal(seo.h1Count, 1);
    const wording = await page.evaluate(() => ({
      headings: [...document.querySelectorAll('h1, h2, h3')].map(node => node.textContent).join(' '),
      body: document.body.innerText,
      brokenImages: [...document.images].filter(image => image.loading !== 'lazy' && (!image.complete || image.naturalWidth === 0)).length
    }));
    assert.equal(wording.brokenImages, 0);
    if (pathname === '/') {
      assert.equal(seo.jsonld[0]['@graph'][0].name, 'LoopMint');
      assert.ok(seo.hasCountryFaq);
      assert.ok(seo.correctedRate);
      const visual = await page.evaluate(() => ({
        heroImages: [...document.querySelectorAll('.hero-scene')].map(image => image.complete && image.naturalWidth > 0 && image.currentSrc.endsWith('.webp')),
        heroAnimation: getComputedStyle(document.querySelector('.hero-football-image')).animationName,
        heroVideoCount: document.querySelectorAll('.hero video').length,
        cardCount: document.querySelectorAll('.clean-content-card').length,
        bodyText: document.body.innerText,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: innerWidth
      }));
      assert.deepEqual(visual.heroImages, [true, true, true]);
      assert.ok(visual.heroAnimation.includes('heroSceneCycle'));
      assert.equal(visual.heroVideoCount, 0);
      assert.equal(visual.cardCount, 6);
      assert.ok(/IPTV/.test(visual.bodyText));
      assert.ok(!/Netflix|Premier League|Disney\+|HBO Max|UFC/.test(visual.bodyText));
      assert.ok(!visual.bodyText.includes('1 Connection (1 Device)'));
      assert.ok(visual.scrollWidth <= visual.viewportWidth);
      await page.waitForTimeout(8000);
      assert.ok(Number(await page.locator('.hero-films-image').evaluate(image => getComputedStyle(image).opacity)) > 0.8);
      await page.waitForTimeout(8000);
      assert.ok(Number(await page.locator('.hero-series-image').evaluate(image => getComputedStyle(image).opacity)) > 0.8);
      assert.equal(await page.locator('.guide-img[loading="lazy"]').count(), 6);
      await page.locator('.guide-img').first().scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const image = document.querySelector('.guide-img');
        return image.complete && image.naturalWidth > 0;
      });
      await page.getByRole('button', { name: /Films and box sets/i }).click();
      await page.waitForTimeout(250);
      assert.ok((await page.locator('#feature-display').innerText()).includes('Browse films, series'));
      await page.locator('button[data-plan="6 Months"][data-price="€55"]').click();
      assert.equal(await page.locator('#checkout-modal').getAttribute('aria-hidden'), 'false');
      assert.deepEqual(await page.locator('.payment-opt-card').evaluateAll(cards => cards.map(card => card.dataset.pm)), ['Card link', 'Bank transfer', 'Ask for options']);
      await page.locator('.payment-opt-card[data-pm="Bank transfer"]').click();
      assert.ok(await page.locator('.payment-opt-card[data-pm="Bank transfer"]').evaluate(element => element.classList.contains('active')));
    }
    assert.deepEqual(pageErrors, [], `${pathname} script errors`);
    console.log(`PASS ${pathname}: title, metadata, canonical, social image, H1`);
    await page.close();
  }
  const robots = await (await fetch('http://127.0.0.1:5500/robots.txt')).text();
  const sitemap = await (await fetch('http://127.0.0.1:5500/sitemap.xml')).text();
  assert.ok(robots.includes('Sitemap: https://loopmint.net/sitemap.xml'));
  for (const [pathname] of expected) assert.ok(sitemap.includes(`<loc>https://loopmint.net${pathname === '/' ? '/' : pathname}</loc>`));
  assert.equal((sitemap.match(/<loc>/g) || []).length, expected.length);
  assert.ok(!(await readFile('index.html', 'utf8')).includes('€6.11 monthly equivalent'));
  console.log('PASS robots.txt, sitemap.xml, corrected source price');
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:5500/') ? route.continue() : route.abort());
  await mobile.goto('http://127.0.0.1:5500/', { waitUntil: 'domcontentloaded' });
  assert.deepEqual(await mobile.locator('.hero-scene').evaluateAll(images => images.map(image => image.complete && image.naturalWidth > 0)), [true, true, true]);
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok(await mobile.locator('.clean-content-board').evaluate(board => {
    const card = board.querySelector('.clean-content-card');
    return getComputedStyle(board).display === 'grid' && card.getBoundingClientRect().width >= 250;
  }));
  assert.ok(await mobile.evaluate(() => {
    const footer = document.querySelector('.site-footer');
    const legal = footer.querySelector('.lm-legal-links');
    return getComputedStyle(footer.querySelector('.footer-main-grid')).gridTemplateColumns.split(' ').length === 2
      && getComputedStyle(legal).display === 'grid'
      && getComputedStyle(footer.querySelector('.footer-bottom-links')).display === 'none'
      && footer.querySelectorAll('.footer-contact-item').length === 2;
  }));
  await mobile.emulateMedia({ reducedMotion: 'reduce' });
  assert.deepEqual(await mobile.locator('.hero-scene').evaluateAll(images => images.map(image => getComputedStyle(image).opacity)), ['1', '0', '0']);
  console.log('PASS mobile hero image and horizontal layout');
  await mobile.close();
} finally {
  await browser.close();
}
