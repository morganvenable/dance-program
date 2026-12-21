// ==UserScript==
// @name         Set list: dances and BPM in Spotify
// @namespace    https://morganvenable.github.io/dance-program/
// @version      0.1.0
// @description  Shows each song's dances, BPM and meter from your set list catalog on Spotify track rows.
// @match        https://open.spotify.com/*
// @match        https://morganvenable.github.io/dance-program/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @run-at       document-idle
// @downloadURL  https://morganvenable.github.io/dance-program/setlist.user.js
// @updateURL    https://morganvenable.github.io/dance-program/setlist.user.js
// ==/UserScript==

(function () {
  'use strict'
  const STORE = 'catalog'
  const PAGE_KEY = 'pacifica.program.v1'

  // On the set list page: copy the catalog into Tampermonkey storage, which the Spotify side reads.
  if (location.hostname !== 'open.spotify.com') {
    let last = ''
    const copy = () => {
      const raw = localStorage.getItem(PAGE_KEY)
      if (!raw || raw === last) return
      last = raw
      try {
        const s = JSON.parse(raw)
        const db = {}
        for (const [k, m] of Object.entries(s.db || {})) {
          if (/^[A-Za-z0-9]{22}$/.test(k)) db[k] = { d: m.d || '', b: m.b || '', src: m.src || '' }
        }
        const inList = (s.list || []).filter(r => !r.pause).map(r => r.k)
        GM_setValue(STORE, { db, inList, title: s.title || '', copied: Date.now() })
      } catch (e) { /* a half-written save; the next check picks it up */ }
    }
    copy()
    setInterval(copy, 2000)
    return
  }

  // On Spotify: label every track row.
  const METER = [[/waltz|hambo|mazurka|polska|valse/i, '3/4'], [/polka/i, '2/4'], [/swing|lindy|blues|fusion|foxtrot|schottische|tango|two.?step|hustle|cha|rumba|bolero|one.?step/i, '4/4']]
  const meterOf = d => {
    const out = []
    for (const part of String(d).split(/\s*\/\s*/)) {
      const hit = METER.find(([re]) => re.test(part))
      if (hit && !out.includes(hit[1])) out.push(hit[1])
    }
    return out.join(' or ')
  }
  let cat = GM_getValue(STORE, null)

  const style = document.createElement('style')
  style.textContent = `
    .sl-chip{display:inline-block;margin-left:8px;padding:0 6px;border-radius:4px;font:600 11px/16px system-ui,sans-serif;white-space:nowrap;vertical-align:middle;letter-spacing:.01em}
    .sl-known{background:#1f3b38;color:#e8fff9}
    .sl-part{background:#3a3424;color:#ffe9b0}
    .sl-none{background:transparent;color:#8a8a8a;border:1px solid #444}
    .sl-in{margin-left:6px;color:#1ed760;font:700 11px system-ui,sans-serif}`
  document.head.appendChild(style)

  function chipFor(id) {
    const m = cat?.db?.[id]
    const el = document.createElement('span')
    el.className = 'sl-chip'
    if (!m || (!m.d && !m.b)) {
      el.classList.add('sl-none')
      el.textContent = 'not in catalog'
      el.title = 'No dance or BPM saved for this song yet.'
      return el
    }
    const bpm = m.b ? (m.src === 'Estimate' ? '~' : '') + Math.round(m.b) + ' BPM' : 'BPM?'
    const meter = m.d ? meterOf(m.d) : ''
    el.classList.add(m.d && m.b ? 'sl-known' : 'sl-part')
    el.textContent = [m.d || 'dance?', bpm, meter].filter(Boolean).join(' · ')
    el.title = (m.src === 'Estimate' ? '~ means the BPM is an estimate. ' : '') + 'From your set list catalog.'
    return el
  }

  function label(row) {
    const link = row.querySelector('a[href^="/track/"]')
    const id = link?.getAttribute('href').split('/')[2]?.split('?')[0]
    if (!id) return
    const key = id + '|' + JSON.stringify(cat?.db?.[id] || null) + '|' + !!cat?.inList?.includes(id)
    if (row.dataset.slKey === key) return
    row.dataset.slKey = key
    row.querySelectorAll('.sl-chip,.sl-in').forEach(x => x.remove())
    // Put the label on the artist line, which every track list shows, so rows keep their height.
    const artist = link.parentElement.querySelector('a[href^="/artist/"]')
    const line = artist ? artist.parentElement : link.parentElement
    line.appendChild(chipFor(id))
    if (cat?.inList?.includes(id)) {
      const tick = document.createElement('span')
      tick.className = 'sl-in'
      tick.textContent = '✓ in set list'
      line.appendChild(tick)
    }
  }

  const all = () => document.querySelectorAll('[data-testid="tracklist-row"]').forEach(label)
  let queued = false
  new MutationObserver(() => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; all() })
  }).observe(document.body, { childList: true, subtree: true })
  GM_addValueChangeListener(STORE, (_k, _old, next) => { cat = next; all() })
  all()
})()
