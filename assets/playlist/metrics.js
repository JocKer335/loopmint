(() => {
  'use strict';
  // Keep the Google tag and automatic click/form listeners off the editor document.
  const key = 'loopmint_analytics_choice';
  const actions = new Set([
    'playlist_sample', 'playlist_create', 'playlist_import', 'playlist_edit',
    'playlist_download_request', 'playlist_trial_click', 'playlist_plans_click',
    'playlist_header_trial_click'
  ]);
  function allowed() {
    try { return localStorage.getItem(key) === 'accepted'; } catch { return false; }
  }
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  const toggle = document.getElementById('analytics');
  if (!toggle) {
    // This document has no forms, file input, download links or playlist data.
    if (window === parent || !allowed()) return;
    try { if (parent.location.origin !== location.origin) return; } catch { return; }
    // The tag can read the frame URL even when page_location is set in config.
    // Align only this blank frame with the public page, without query or hash.
    const page = location.origin + '/playlist-manager.html';
    history.replaceState(null, '', page);
    const id = 'G-BSNXB0B4Z6';
    window.dataLayer = [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', id, {
      page_location: page,
      page_referrer: '', allow_google_signals: false, allow_ad_personalization_signals: false
    });
    window.addEventListener('message', event => {
      if (event.source === parent && event.origin === location.origin && actions.has(event.data) && allowed()) {
        window.gtag('event', event.data, {send_to: id});
      }
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
    return;
  }

  let frame, ready = false;
  const pending = [];
  window.trackPlaylistAction = action => {
    if (!frame || !actions.has(action) || !allowed()) return;
    if (ready) frame.contentWindow.postMessage(action, location.origin);
    else if (pending.length < 100) pending.push(action);
  };
  function sync() {
    toggle.checked = allowed();
    if (!toggle.checked) {
      frame?.remove();
      frame = null;
      ready = false;
      pending.length = 0;
    } else if (!frame) {
      frame = document.createElement('iframe');
      frame.hidden = true;
      frame.title = 'Optional usage statistics';
      frame.src = 'assets/playlist/metrics.html';
      frame.onload = e => {
        if (e.target !== frame) return;
        ready = true;
        pending.splice(0).forEach(window.trackPlaylistAction);
      };
      document.body.append(frame);
    }
  }
  toggle.closest('label').hidden = false;
  toggle.addEventListener('change', () => {
    try { localStorage.setItem(key, toggle.checked ? 'accepted' : 'declined'); }
    catch { toggle.disabled = true; }
    sync();
  });
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
