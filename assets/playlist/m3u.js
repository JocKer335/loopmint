// Read and write text only. Never dereference stream, logo or guide URLs.
const Playlist = (() => {
  const maxBytes = 20 * 1024 * 1024;
  const maxEntries = 50000;
  const stream = /^(?:https?|rt[ms]ps?|rtsp|rtp|udp|srt|mms):\/\/[^\s]/i;
  const groupAttr = /(\s+group-title\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s]+))/i;
  const groupLine = /^#EXTGRP:/i;
  const info = /^#EXTINF:/i;
  const badText = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/;
  function fail(message) { throw new Error(message); }

  // Commas inside quoted metadata belong to the attribute, not the name.
  function splitInfo(line) {
    let quote = '';
    for (let i = 8; i < line.length; i++) {
      const ch = line[i];
      if (quote) {
        if (ch === quote && line[i - 1] !== '\\') quote = '';
      } else if (ch === '"' || (ch === "'" && line[i - 1] === '=')) quote = ch;
      else if (ch === ',') return [line.slice(0, i), line.slice(i + 1)];
    }
    fail('A channel is missing the comma before its name. Check the #EXTINF lines.');
  }

  function parse(text, fromFile = false) {
    if (new TextEncoder().encode(text).length > maxBytes) fail('Choose a smaller file. The limit is 20 MB.');
    const bom = text.startsWith('\uFEFF');
    text = text.replace(/^\uFEFF/, '');
    if (badText.test(text) || /^\s*</.test(text)) fail('This does not look like a UTF-8 channel list.');
    if (/^[ \t]*#EXT-X-/mi.test(text)) fail('This is an HLS playback manifest. Choose a channel list instead.');
    const eol = text.match(/\r\n?|\n/)?.[0] || '\n';
    const header = [], items = [];
    let pending = [], meta = -1, inHeader = true;
    let lineNo = 0;
    for (const match of text.matchAll(/([^\r\n]*)(?:\r\n?|\n|$)/g)) {
      const raw = match[1];
      lineNo++;
      if (lineNo > 500000) fail('This file has too many lines. Split it into smaller playlists.');
      const line = raw.trim();
      if (line.length > 65536) fail('A line is too long. Please check line ' + lineNo + '.');
      if (/^#EXTM3U(?:\s|$)/i.test(line)) {
        if (!inHeader || header.length) fail('Use a single playlist with one #EXTM3U header.');
        header.push(raw);
        continue;
      }
      if (!line && inHeader && !header.length) continue;
      if (inHeader && (!line || /^#(?:EXTENC:|PLAYLIST:|EXTALB:|EXTART:|EXTGENRE:|EXTIMG:|EXTSIZE:|[ \t])/i.test(line))) {
        header.push(raw);
        continue;
      }
      inHeader = false;
      if (info.test(line)) {
        if (meta !== -1) fail('A channel before line ' + lineNo + ' has no stream address.');
        meta = pending.length;
      }
      if (!line || line.startsWith('#')) {
        pending.push(raw);
        continue;
      }
      if (!stream.test(line) && !(/^[^:<>"|?#]+\.(?:mp[34]|mkv|ts|aac|flac|m3u8|wav|ogg|avi|m4v)$/i.test(line))) {
        fail('Check line ' + lineNo + '. Expected a stream address or a relative media file path.');
      }
      if (items.length >= maxEntries) fail('This list exceeds 50,000 channels. Split it into smaller files.');
      const [prefix, label] = meta < 0 ? ['', ''] : splitInfo(pending[meta].trimStart());
      const attr = groupAttr.exec(prefix);
      const group = attr ? attr[2] ?? attr[3] ?? attr[4] : pending.find(x => groupLine.test(x.trim()))?.trim().slice(8) || '';
      // Never substitute a private URL for a missing display name.
      const name = label.trim() || 'Channel ' + (items.length + 1);
      items.push({name, group, url:line, lines:pending, meta, raw});
      meta = -1;
      pending = [];
    }
    if (meta !== -1) fail('The last channel has no stream address.');
    if (!items.length) fail('No channels found. Open a playlist or paste its contents.');
    if (!fromFile && items.length === 1 && !header.length && items[0].meta < 0 && stream.test(items[0].url)) {
      fail('That looks like a single URL. Paste the playlist contents, or start from scratch to add one channel.');
    }
    while (pending.length && !pending.at(-1).trim()) pending.pop();
    return {header, items, footer:pending, eol, bom};
  }

  function update(old, name, group, url) {
    name = name.trim();
    group = group.trim();
    url = url.trim();
    if (!name || !url || badText.test(name + group + url) || /[\r\n]/.test(name + group + url)) fail('Enter a name and a single-line stream address.');
    if (name.length + group.length > 65536 || url.length > 65536) fail('Shorten the channel name, group or address.');
    if (group !== old?.group && /["\\]/.test(group)) fail('Remove double quotes and backslashes from the group name.');
    if (old?.url !== url) {
      if (!stream.test(url) || /\s/.test(url)) fail('Enter a full stream URL, such as https://example.org/channel.m3u8.');
      try { if (!new URL(url).hostname) throw Error(); }
      catch { fail('Check the stream URL and host name.'); }
    }
    let lines = old ? old.lines.slice() : [];
    let meta = old?.meta ?? -1;
    if (!old || old.name !== name || old.group !== group) {
      let prefix = meta < 0 ? '#EXTINF:-1' : splitInfo(lines[meta].trimStart())[0];
      if (old?.group !== group) {
        const field = group ? ' group-title="' + group + '"' : '';
        prefix = groupAttr.test(prefix) ? prefix.replace(groupAttr, () => field) : prefix + field;
        lines = lines.map(x => groupLine.test(x.trim()) ? (group ? '#EXTGRP:' + group : '') : x);
      }
      if (meta < 0) { lines.unshift(''); meta = 0; }
      lines[meta] = prefix + ',' + name;
      if (lines[meta].length > 65536) fail('Shorten the channel name or group.');
    }
    return {name, group, url, lines, meta, raw:old?.url === url ? old.raw : url};
  }

  function encode(list) {
    const lines = list.header.slice();
    if (!lines.some(x => /^#EXTM3U(?:\s|$)/i.test(x.trim()))) lines.unshift('#EXTM3U');
    for (const entry of list.items) {
      for (const line of entry.lines) lines.push(line);
      lines.push(entry.raw);
    }
    for (const line of list.footer) lines.push(line);
    return (list.bom ? '\uFEFF' : '') + lines.join(list.eol) + list.eol;
  }
  return {parse, encode, update, maxBytes, maxEntries};
})();
if (typeof module !== 'undefined') module.exports = Playlist;
