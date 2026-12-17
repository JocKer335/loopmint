import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../assets/playlist/m3u.js', import.meta.url), 'utf8');
const api = runInNewContext(source + '\nPlaylist', {TextEncoder, URL});

const header = '\uFEFF#EXTM3U x-tvg-url="https://example.invalid/epg"';
const news = '#EXTINF:-1 tvg-id="news" group-title="Local, TV",Evening, HD';
const list = [header, news, '#EXTVLCOPT:http-user-agent=Sample', 'https://example.invalid/news',
  '#EXTINF:-1,الموسيقى', '#EXTGRP:Radio', 'https://example.invalid/music', ''].join('\r\n');

test('keeps guide metadata, Unicode, quoted commas, channel options and line endings', () => {
  const parsed = api.parse(list);
  assert.equal(parsed.items[0].name, 'Evening, HD');
  assert.equal(parsed.items[0].group, 'Local, TV');
  assert.equal(parsed.items[1].group, 'Radio');
  assert.equal(api.encode(parsed), list);
});

test('edits travel with the channel and leave the original item intact', () => {
  const parsed = api.parse(list);
  const [one, two] = parsed.items;
  parsed.items = [api.update(two, 'FM', 'Audio', two.url), api.update(one, 'City, TV', 'Ireland', 'https://example.invalid/city')];
  const copy = api.encode(parsed);
  assert.ok(copy.includes('#EXTGRP:Audio'));
  assert.ok(copy.includes('tvg-id="news" group-title="Ireland",City, TV\r\n#EXTVLCOPT:http-user-agent=Sample\r\nhttps://example.invalid/city'));
  assert.equal(one.lines[0], news);
  assert.equal(api.parse(copy).items[0].name, 'FM');
  assert.equal(api.encode(api.parse(copy)),copy);
});

test('rejects invalid and incomplete files without dropping damaged entries', () => {
  for (const invalid of ['#EXTM3U', list + '#EXTINF:-1,Missing', list + 'javascript:bad', '#EXTM3U\n#EXT-X-TARGETDURATION:6\nsegment.ts', '<html>']) {
    assert.throws(() => api.parse(invalid));
  }
  assert.throws(() => api.update(null,'Two\nlines','', 'https://example.invalid/a'));
  assert.throws(() => api.update(null,'Test','', 'javascript:bad'));
  assert.throws(() => api.parse('https://example.invalid/list.m3u'));
  assert.equal(api.parse('https://example.invalid/radio', true).items.length, 1);
});

test('plain playlists can be named and exported as extended M3U', () => {
  const parsed = api.parse('https://example.invalid/1\nhttps://example.invalid/2');
  parsed.items[0] = api.update(parsed.items[0], 'First channel', '', parsed.items[0].url);
  assert.ok(api.encode(parsed).startsWith('#EXTM3U\n#EXTINF:-1,First channel\n'));
});
