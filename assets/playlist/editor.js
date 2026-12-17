(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const svg = 'http://www.w3.org/2000/svg';
  for (let i = 0; i < 34; i++) {
    const line = document.createElementNS(svg, 'path');
    line.setAttribute('d', 'M0 87 C110 '+(105-i*3)+' 130 '+(185-i*3)+' 213 '+(89-i)+' S317 '+(14+i*5)+' 387 '+(66+i)+' S460 82 500 76');
    $('wave').querySelector('g').append(line);
  }

  const track = name => window.trackPlaylistAction?.(name);
  $('headerTrial').onclick = () => track('playlist_header_trial_click');
  $('plans').onclick = () => track('playlist_plans_click');
  $('trialOffer').onclick = () => track('playlist_trial_click');
  $('dismiss').onclick = () => {
    $('offer').hidden = true;
    $('export').focus();
  };

  let list, backup, filename, page = 0, dirty = false, busy = false, visible = [];
  const checked = new Set(), size = 40;
  const modal = $('modal'), fields = $('fields');
  const warn = e => { e.preventDefault(); e.returnValue = true; };
  function unsaved(value) {
    dirty = value;
    if (value) window.addEventListener('beforeunload', warn);
    else window.removeEventListener('beforeunload', warn);
  }

  function dialog(title, submit, action, destructive = false) {
    $('dialogTitle').textContent = title;
    $('apply').textContent = submit;
    $('apply').classList.toggle('danger', destructive);
    $('problem').textContent = '';
    $('form').onsubmit = e => {
      e.preventDefault();
      try {
        action();
        modal.close();
      } catch (err) { $('problem').textContent = err.message; }
    };
    modal.showModal();
    (fields.querySelector('input, textarea') || $('cancel')).focus();
  }
  function cleanDialog() {
    fields.replaceChildren();
    $('form').onsubmit = null;
  }
  $('cancel').onclick = () => modal.close();
  modal.onclose = cleanDialog;
  function field(label, value, kind = 'text') {
    const wrap = make('label', '', label), input = make(kind === 'textarea' ? 'textarea' : 'input');
    if (kind !== 'textarea') input.type = kind;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    input.value = value;
    wrap.append(input);
    fields.append(wrap);
    return input;
  }
  function open(data, name, demo = false) {
    list = data;
    filename = name;
    $('filename').textContent = filename;
    $('demo').hidden = !demo;
    $('error').textContent = '';
    $('welcome').hidden = true;
    $('editor').hidden = false;
    $('search').value = '';
    $('filter').value = '';
    page = 0;
    refresh('');
    $('filename').focus({preventScroll:true});
    track(demo ? 'playlist_sample' : data.items.length ? 'playlist_import' : 'playlist_create');
  }
  function closeList() {
    unsaved(false);
    list = backup = filename = null;
    visible = [];
    checked.clear();
    $('rows').replaceChildren();
    $('search').value = $('filename').textContent = $('status').textContent = '';
    $('filter').replaceChildren();
    $('offer').hidden = true;
    $('editor').hidden = true;
    $('welcome').hidden = false;
    $('pick').focus();
  }
  $('clear').onclick = () => {
    if (!dirty) return closeList();
    fields.append(make('p', '', 'You have changes that have not been downloaded. Closing this file discards those changes. Your original file stays intact.'));
    dialog('Discard changes?', 'Discard changes', closeList, true);
  };
  async function load(files) {
    if (busy || list) return;
    const file = files[0];
    if (files.length !== 1 || !/\.m3u8?$/i.test(file.name)) {
      $('error').textContent = 'Choose one .m3u or .m3u8 file.';
      return;
    }
    if (file.size > Playlist.maxBytes) {
      $('error').textContent = 'Choose a smaller file. The limit is 20 MB.';
      return;
    }
    busy = true;
    for (const b of $('welcome').querySelectorAll('button')) b.disabled = true;
    $('error').textContent = 'Reading your playlist…';
    try {
      const bytes = await file.arrayBuffer();
      const text = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
      open(Playlist.parse(text, true), file.name);
    } catch (e) {
      $('error').textContent = e instanceof TypeError ? 'Save this file as UTF-8 and try again.' : e.message;
    } finally {
      busy = false;
      for (const b of $('welcome').querySelectorAll('button')) b.disabled = false;
    }
  }
  $('pick').onclick = () => $('file').click();
  $('file').onchange = () => {
    if ($('file').files.length) load(Array.from($('file').files));
    $('file').value = '';
  };
  for (const type of ['dragover','drop']) window.addEventListener(type, e => {
    if (e.dataTransfer.types.includes('Files')) e.preventDefault();
  });
  $('drop').ondragover = e => { e.preventDefault(); $('drop').classList.add('active'); };
  $('drop').ondragleave = e => { if (!$('drop').contains(e.relatedTarget)) $('drop').classList.remove('active'); };
  $('drop').ondrop = e => {
    e.preventDefault();
    $('drop').classList.remove('active');
    load(e.dataTransfer.files);
  };
  $('paste').onclick = () => {
    fields.append(make('p', '', 'Paste the contents of an M3U file. A web link alone cannot load a list.'));
    const text = field('Playlist text', '', 'textarea');
    text.required = true;
    dialog('Paste playlist text', 'Open playlist', () => {
      open(Playlist.parse(text.value), 'playlist.m3u');
      unsaved(true);
    });
  };
  $('sample').onclick = () => {
    const entries = [['Coastal News','News'],['City FM','Radio'],['Weekend Sports','Sport'],['Wild Atlantic','Nature'],['Piano Radio','Radio']];
    const content = entries.map(([name,group],i) => '#EXTINF:-1 group-title="'+group+'",'+name+'\nhttps://example.invalid/'+i+'.m3u8');
    open(Playlist.parse('#EXTM3U\n'+content.join('\n')), 'sample.m3u', true);
  };
  $('empty').onclick = () => open({header:['#EXTM3U'],items:[],footer:[],eol:'\n'},'playlist.m3u');

  function snapshot() {
    backup = {items:list.items.slice(), dirty, page};
    unsaved(true);
    track('playlist_edit');
  }
  $('undo').onclick = () => {
    list.items = backup.items;
    page = backup.page;
    unsaved(backup.dirty);
    backup = null;
    refresh('Last change undone.');
  };
  function refresh(message) {
    $('offer').hidden = true;
    checked.clear();
    $('status').textContent = message;
    $('undo').disabled = !backup;
    $('export').disabled = !list.items.length;
    $('add').disabled = list.items.length >= Playlist.maxEntries;
    const groups = new Set(list.items.map(x => x.group));
    const previous = $('filter').value;
    const options = document.createDocumentFragment();
    options.append(new Option('All groups',''));
    for (const group of [...groups].sort()) options.append(new Option(group || 'Ungrouped','g'+group));
    $('filter').replaceChildren(options);
    if (previous && groups.has(previous.slice(1))) $('filter').value = previous;
    const count = list.items.length;
    $('summary').textContent = count.toLocaleString('en-IE') + (count === 1 ? ' channel' : ' channels') + (dirty ? ' · Unsaved changes' : '');
    render();
  }
  function selection() {
    $('selected').textContent = checked.size+' selected';
    $('selection').hidden = !checked.size;
    const amount = visible.filter(i => checked.has(i)).length;
    $('all').disabled = !visible.length;
    $('all').checked = amount > 0 && amount === visible.length;
    $('all').indeterminate = amount > 0 && amount < visible.length;
  }
  $('all').onchange = () => {
    for (const i of visible) {
      if ($('all').checked) checked.add(i);
      else checked.delete(i);
    }
    render();
  };
  $('deselect').onclick = () => { checked.clear(); render(); };
  $('remove').onclick = () => remove(checked);
  function remove(indices) {
    const count = indices.size;
    fields.append(make('p','','This changes only the working copy in this tab. You can undo the last change.'));
    dialog(count === 1 ? 'Remove this channel?' : 'Remove '+count+' channels?', 'Remove', () => {
      snapshot();
      list.items = list.items.filter((_,i) => !indices.has(i));
      refresh(count === 1 ? 'Channel removed.' : count+' channels removed.');
    },true);
  }
  function move(i, target) {
    snapshot();
    const items = list.items;
    items.splice(target,0,items.splice(i,1)[0]);
    page = Math.floor(target/size);
    refresh('Moved to position '+(target+1)+'.');
    const row = $('rows').children[target%size];
    row?.focus({preventScroll:true});
    row?.scrollIntoView({block:'nearest'});
  }
  function edit(i) {
    const old = list.items[i], adding = !old;
    const name = field('Channel name',old?.name || '');
    name.required = true;
    const group = field('Group (optional)',old?.group || '');
    const url = field('Stream URL',old?.url || '', 'password');
    url.autocomplete = 'new-password';
    url.required = true;
    const reveal = make('label','reveal','Show stream address');
    const box = make('input');
    box.type = 'checkbox';
    box.onchange = () => { url.type = box.checked ? 'text' : 'password'; };
    reveal.prepend(box);
    fields.append(reveal);
    const pos = field('Position in full playlist',i+1,'number');
    pos.min = 1;
    pos.max = list.items.length + Number(adding);
    pos.required = true;
    dialog(adding ? 'Add a channel' : 'Edit channel', adding ? 'Add channel' : 'Save changes', () => {
      const item = Playlist.update(old,name.value,group.value,url.value);
      const target = pos.valueAsNumber - 1;
      snapshot();
      if (!adding) list.items.splice(i,1);
      list.items.splice(target,0,item);
      $('filter').value = $('search').value = '';
      page = Math.floor(target/size);
      refresh((adding ? 'Added' : 'Saved')+' channel at position '+(target+1)+'.');
      $('rows').children[target%size]?.scrollIntoView({block:'nearest'});
    });
  }
  $('add').onclick = () => edit(list.items.length);
  function action(icon, label, handler, disabled = false, cls = '') {
    const b = make('button', cls);
    b.title = label;
    b.setAttribute('aria-label',label);
    b.disabled = disabled;
    b.onclick = handler;
    const pic = document.createElementNS(svg,'svg'), use = document.createElementNS(svg,'use');
    pic.setAttribute('class','icon');
    pic.setAttribute('aria-hidden','true');
    use.setAttribute('href','#'+icon);
    pic.append(use);
    b.append(pic);
    return b;
  }
  function render() {
    const query = $('search').value.trim().toLowerCase(), group = $('filter').value;
    const matches = [];
    list.items.forEach((x,i) => {
      if ((!group || x.group === group.slice(1)) && (!query || x.name.toLowerCase().includes(query))) matches.push(i);
    });
    const total = matches.length;
    page = Math.max(0,Math.min(page,Math.ceil(total/size)-1));
    const offset = page*size;
    visible = matches.slice(offset,offset+size);
    const frag = document.createDocumentFragment();
    for (const i of visible) {
      const item = list.items[i], li = make('li','line'), toggle = make('input');
      li.tabIndex = -1;
      toggle.type = 'checkbox';
      toggle.checked = checked.has(i);
      toggle.setAttribute('aria-label','Select channel '+(i+1));
      toggle.onchange = () => {
        if (toggle.checked) checked.add(i);
        else checked.delete(i);
        selection();
      };
      const actions = make('div','row-actions');
      actions.append(action('pen','Edit channel '+(i+1),()=>edit(i)));
      if (!query && !group) actions.append(
        action('up','Move channel up',()=>move(i,i-1),i===0),
        action('up','Move channel down',()=>move(i,i+1),i===list.items.length-1,'down')
      );
      actions.append(action('bin','Remove channel '+(i+1),()=>remove(new Set([i])),false,'danger'));
      li.append(toggle,make('span','position',i+1),make('span','channel',item.name),make('span','group',item.group || 'Ungrouped'),actions);
      frag.append(li);
    }
    if (!total) frag.append(make('li','blank',list.items.length ? 'No matching channels. Try another search or group.' : 'Use Add channel to start your list.'));
    $('rows').replaceChildren(frag);
    $('range').textContent = total ? (offset+1)+'–'+(offset+visible.length)+' of '+total : '0 channels';
    $('prev').disabled = !page;
    $('next').disabled = offset+size >= total;
    selection();
  }
  function filter() { page = 0; checked.clear(); render(); }
  $('search').oninput = $('filter').onchange = filter;
  function turn(delta) { page += delta; render(); $('search').focus(); }
  $('prev').onclick = () => turn(-1);
  $('next').onclick = () => turn(1);

  $('export').onclick = () => {
    fields.append(make('p','','The file contains your stream addresses and may include private login details. Save it somewhere you trust.'));
    const name = field('File name', filename.replace(/\.m3u8?$/i,'')+'-edited');
    name.required = true;
    const label = make('label','','File type');
    const ext = make('select');
    ext.append(new Option('M3U (.m3u)','.m3u'),new Option('M3U8 (.m3u8)','.m3u8'));
    ext.value = filename.toLowerCase().endsWith('.m3u8') ? '.m3u8' : '.m3u';
    label.append(ext);
    fields.append(label);
    dialog('Download playlist','Download copy',() => {
      const base = name.value.trim().replace(/\.m3u8?$/i,'').replace(/[\\/:*?"<>|]/g,'-').slice(0,120);
      if (!base) throw Error('Enter a file name.');
      const blob = new Blob([Playlist.encode(list)],{type:'application/octet-stream'});
      const link = make('a');
      link.download = base + ext.value;
      link.href = URL.createObjectURL(blob);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      unsaved(false);
      if (backup) backup.dirty = true;
      $('summary').textContent = $('summary').textContent.split(' · ')[0];
      $('status').textContent = 'Download requested. Check the saved file before closing this tab.';
      $('offer').hidden = false;
      track('playlist_download_request');
    });
  };
})();
