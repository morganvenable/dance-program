// ==UserScript==
// @name         Set list: dances and BPM in Spotify
// @namespace    https://morganvenable.github.io/dance-program/
// @version      1.1.0
// @description  Shows each song's dances, BPM and meter on Spotify track rows. Loads the current overlay from the set list site each time, so updates need no reinstall.
// @match        https://open.spotify.com/*
// @match        https://morganvenable.github.io/dance-program/*
// @match        file:///*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_xmlhttpRequest
// @connect      api.reccobeats.com
// @connect      morganvenable.github.io
// @connect      api.github.com
// @run-at       document-idle
// @downloadURL  https://morganvenable.github.io/dance-program/setlist.user.js
// @updateURL    https://morganvenable.github.io/dance-program/setlist.user.js
// ==/UserScript==

// This file only loads overlay.js from the set list site and runs it. The last copy that
// loaded is kept, so the overlay still works if the site can't be reached.
(function () {
  const URL = 'https://morganvenable.github.io/dance-program/overlay.js'
  let ran = false
  const run = code => {
    if (ran || !code) return
    ran = true
    new Function('GM_getValue', 'GM_setValue', 'GM_addValueChangeListener', 'GM_xmlhttpRequest', code)(
      GM_getValue, GM_setValue, GM_addValueChangeListener, GM_xmlhttpRequest)
  }
  const fallback = () => run(GM_getValue('overlay', ''))
  GM_xmlhttpRequest({
    method: 'GET',
    url: URL + '?t=' + Math.floor(Date.now() / 60000),
    timeout: 8000,
    onload: r => {
      if (r.status === 200 && r.responseText.includes('sl-chip')) {
        GM_setValue('overlay', r.responseText)
        run(r.responseText)
      } else fallback()
    },
    onerror: fallback,
    ontimeout: fallback
  })
})()
