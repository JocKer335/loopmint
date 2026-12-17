import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const site = 'https://loopmint.net';
const editor = site + '/playlist-manager.html';
const secret = 'test-private-123';
const sample = '#EXTM3U\n#EXTINF:-1,' + secret + '\nhttps://example.invalid/' + secret + '\n';
const key = 'loopmint_analytics_choice';

try {
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({viewport: {width, height: 900}, serviceWorkers:'block'});
    const errors = [], tags = [];
    await ctx.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === 'https://www.googletagmanager.com' && url.pathname === '/gtag/js') {
        tags.push(url.href);
        return route.fulfill({contentType:'application/javascript', body:'/* no external tracking in tests */'});
      }
      if (url.origin !== site) {
        errors.push('external request ' + url.host);
        return route.abort();
      }
      const file = path.resolve('.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
      if (!file.startsWith(process.cwd() + path.sep) || !fs.existsSync(file)) {
        errors.push('missing ' + url.pathname);
        return route.fulfill({status:404});
      }
      return route.fulfill({path:file});
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(5000);
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    const fits = async page => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.goto(editor);
    await fits(p);
    assert(!await p.isChecked('#analytics'));
    await p.click('#sample');
    await p.click('[aria-label="Edit channel 3"]');
    await p.locator('#fields input[type=text]').nth(1).fill('Favourites');
    await p.fill('#fields input[type=number]', '1');
    await p.click('#apply');
    assert.equal(await p.locator('.channel').first().textContent(), 'Weekend Sports');
    await p.click('#undo');
    await p.click('#clear');
    assert.equal(tags.length, 0);
    const other = await ctx.newPage();
    await other.goto(site + '/blog/how-to-edit-m3u-playlist.html');
    await other.click('[data-choice="declined"]');
    await fits(other);
    assert.equal(await other.locator('h1').count(), 1);
    assert.equal(await other.locator('.hero-actions .button').evaluate(a => a.href), editor);
    const load = () => p.setInputFiles('#file', {name:secret+'.m3u',mimeType:'application/octet-stream',buffer:Buffer.from(sample)});
    await load();
    await p.waitForSelector('#filename');
    await p.click('#export');
    await p.click('#cancel');
    assert(!await p.isVisible('#offer'));
    assert.equal(tags.length, 0);
    assert.equal(p.frames().length, 1);
    await p.click('#clear');
    await p.check('#analytics');
    const data = () => p.evaluate(() => Array.from(document.querySelector('iframe')?.contentWindow.dataLayer || [], item => Array.from(item)));
    await p.waitForFunction(() => document.querySelector('iframe')?.contentWindow.dataLayer?.length);
    await p.waitForLoadState('load');
    assert.equal((await data()).find(e => e[0] === 'config')[1], 'G-BSNXB0B4Z6');
    await load();
    await p.click('[aria-label="Edit channel 1"]');
    await p.locator('#fields input').first().fill('Edited ' + secret);
    await p.click('#apply');
    await p.fill('#search', secret);
    await p.click('#export');
    const [download] = await Promise.all([p.waitForEvent('download'),p.click('#apply')]);
    const saved = fs.readFileSync(await download.path(), 'utf8');
    assert(saved.includes('Edited ' + secret) && saved.includes('https://example.invalid/' + secret));
    assert(await p.isVisible('#offer'));
    await fits(p);
    for (const [id,hash,selector] of [['trialOffer','trial','#trial-modal.open'],['plans','pricing','#pricing']]) {
      const [tab] = await Promise.all([p.waitForEvent('popup'),p.click('#'+id)]);
      await tab.waitForSelector(selector,{timeout:5000});
      assert.equal(tab.url(), site + '/#' + hash);
      await tab.close();
    }
    await p.evaluate(s => {
      const win = document.querySelector('iframe').contentWindow;
      win.postMessage(s, location.origin);
      win.postMessage({event:'playlist_edit',name:s}, location.origin);
      window.trackPlaylistAction(s);
    },secret);
    await p.click('#dismiss');
    assert(!await p.isVisible('#offer'));
    assert(tags[0].endsWith('id=G-BSNXB0B4Z6'));
    const queue = await data();
    assert(!JSON.stringify(queue).includes(secret));
    assert.equal(queue.find(e => e[0] === 'config')[2].page_location, editor);
    assert.equal(await p.evaluate(() => document.querySelector('iframe').contentWindow.location.href), editor);
    assert.equal(p.url(), editor);
    assert.deepEqual(queue.filter(e => e[0] === 'event').map(e => e.slice(1)), [
      'playlist_import','playlist_edit','playlist_download_request','playlist_trial_click','playlist_plans_click'
    ].map(name => [name,{send_to:'G-BSNXB0B4Z6'}]));
    await other.evaluate(k => localStorage.setItem(k, 'declined'),key);
    await p.waitForFunction(() => !document.querySelector('iframe'));
    assert(!await p.isChecked('#analytics'));
    assert.equal(await p.locator('.channel').first().textContent(),'Edited ' + secret);
    await p.click('#clear');
    await p.setInputFiles('#file',{name:'edited.m3u', mimeType:'application/octet-stream', buffer:Buffer.from(saved)});
    await p.waitForSelector('#filename');
    assert.equal(await p.locator('.channel').first().textContent(),'Edited ' + secret);
    assert.deepEqual(errors,[]);
    console.log('Passed at', width, 'px');
    await ctx.close();
  }
} finally {
  await browser.close();
}
