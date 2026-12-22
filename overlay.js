// Set list overlay: shows dances, BPM and meter on Spotify track rows.
// Loaded by setlist.user.js on every page load, so changes here need no reinstall.
// Runs with GM_getValue, GM_setValue, GM_addValueChangeListener and GM_xmlhttpRequest passed in.

(function () {
  'use strict'
  const STORE = 'catalog', EDITS = 'edits', TOKEN = 'github', SHARED = 'shared'
  // The online catalog: data/songs.json in the public dance-program repository.
  const DB = { api: 'https://api.github.com/repos/morganvenable/dance-program/contents/data/songs.json',
    page: 'https://morganvenable.github.io/dance-program/data/songs.json', me: 'dj-1' }
  const PAGE_KEY = 'pacifica.program.v1'

  // On a set list page (hosted, or a copy opened from disk): merge its catalog into Tampermonkey
  // storage, which the Spotify side reads. Merging means an empty or older copy never erases labels.
  if (location.hostname !== 'open.spotify.com') {
    if (location.protocol === 'file:' && !/DanceProgram\.html$|setlist[^/]*\.html$/i.test(location.pathname)) return
    let last = ''
    const copy = () => {
      const raw = localStorage.getItem(PAGE_KEY)
      if (!raw || raw === last) return
      last = raw
      try {
        const s = JSON.parse(raw)
        const prev = GM_getValue(STORE, null) || { db: {}, inList: [] }
        const db = { ...prev.db }
        for (const [k, m] of Object.entries(s.db || {})) {
          if (/^[A-Za-z0-9]{22}$/.test(k) && (m.d || m.b)) db[k] = { d: m.d || '', b: m.b || '', src: m.src || '' }
        }
        const songs = (s.list || []).filter(r => !r.pause).map(r => r.k)
        const inList = songs.length ? songs : prev.inList
        GM_setValue(STORE, { db, inList, title: songs.length ? s.title || '' : prev.title, copied: Date.now() })
      } catch (e) { /* a half-written save; the next check picks it up */ }
    }
    // Labels made in Spotify wait in Tampermonkey storage until a set list page takes them.
    // The page replies with what it saved; only those exact edits are cleared.
    const deliver = () => {
      const edits = GM_getValue(EDITS, {})
      if (Object.keys(edits).length) window.postMessage({ type: 'setlist-labels', songs: edits }, '*')
    }
    window.addEventListener('message', e => {
      if (e.data?.type !== 'setlist-labels-ok') return
      const edits = { ...GM_getValue(EDITS, {}) }
      for (const [id, at] of Object.entries(e.data.ok || {})) if (edits[id]?.at === at) delete edits[id]
      GM_setValue(EDITS, edits)
    })
    // The set list page keeps the GitHub token that lets the Spotify side save online.
    const token = () => { const t = localStorage.getItem('setlist.github'); if (t && t !== GM_getValue(TOKEN, '')) GM_setValue(TOKEN, t) }
    const tick = () => { copy(); deliver(); token() }
    tick()
    setInterval(tick, 2000)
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

  // The online catalog, refreshed when a page opens if the copy is over two minutes old.
  // Read through GitHub's API when a token is known (always current), else from the site.
  let shared = GM_getValue(SHARED, { songs: {}, at: 0 })
  const b64e = t => btoa(unescape(encodeURIComponent(t))), b64d = t => decodeURIComponent(escape(atob(t.replace(/\s/g, ''))))
  const gh = (method, body) => new Promise((ok, bad) => GM_xmlhttpRequest({
    method, url: DB.api + (method === 'GET' ? '?ref=main&t=' + Date.now() : ''), timeout: 15000,
    headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + GM_getValue(TOKEN, ''), 'Content-Type': 'application/json' },
    data: body ? JSON.stringify(body) : undefined,
    onload: r => ok(r), onerror: bad, ontimeout: bad }))
  const readApi = () => gh('GET').then(r => {
    if (r.status !== 200) throw Error('read ' + r.status)
    const j = JSON.parse(r.responseText)
    return { doc: JSON.parse(b64d(j.content)), sha: j.sha }
  })
  const readPage = () => new Promise((ok, bad) => GM_xmlhttpRequest({ method: 'GET', url: DB.page + '?t=' + Date.now(), timeout: 15000,
    onload: r => r.status === 200 ? ok({ doc: JSON.parse(r.responseText), sha: '' }) : bad(Error('read ' + r.status)), onerror: bad, ontimeout: bad }))
  const keepOnline = songs => { shared = { songs, at: Date.now() }; GM_setValue(SHARED, shared) }
  function refresh() {
    (GM_getValue(TOKEN, '') ? readApi().catch(readPage) : readPage())
      .then(({ doc }) => keepOnline(doc.songs || {})).catch(() => { /* keep the copy we have */ })
  }
  if (Date.now() - shared.at > 2 * 60000) refresh()

  // Labels set here go straight to the online catalog when a token is known. Until they're saved
  // they stay in Tampermonkey storage, and a set list page can still take them.
  let pushing = false
  async function pushEdits() {
    if (pushing || !GM_getValue(TOKEN, '')) return
    pushing = true
    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        const mine = GM_getValue(EDITS, {}), ids = Object.keys(mine)
        if (!ids.length) return
        const { doc, sha } = await readApi()
        const songs = { ...(doc.songs || {}) }
        for (const id of ids) {
          const x = mine[id], r = { ...(songs[id] || {}) }
          r.t = r.t || x.t || ''; r.a = r.a || x.a || ''
          if (typeof x.d === 'string') { if (x.d) r.d = x.d; else delete r.d }
          if (x.b !== undefined) { if (Number(x.b)) { r.b = Math.round(Number(x.b) * 10) / 10; r.src = x.src === 'Estimate' ? 'Estimate' : 'DJ' } else { delete r.b; delete r.src } }
          r.from = [...new Set([...(r.from || []), DB.me])]
          songs[id] = r
        }
        const body = JSON.stringify({ ...doc, songs }, null, 1) + '\n'
        const r = await gh('PUT', { message: 'Label ' + ids.length + ' song' + (ids.length === 1 ? '' : 's') + ' from Spotify', content: b64e(body), sha, branch: 'main' })
        if (r.status === 409 || r.status === 422) continue
        if (r.status !== 200 && r.status !== 201) return
        keepOnline(songs)
        // The catalog copy from the set list page must not hold the old values for these songs.
        const c = GM_getValue(STORE, null)
        if (c) { const db = { ...c.db }; for (const id of ids) db[id] = { d: songs[id].d || '', b: songs[id].b || '', src: songs[id].src === 'Estimate' ? 'Estimate' : songs[id].b ? 'Edited' : '' }; GM_setValue(STORE, { ...c, db }) }
        const left = { ...GM_getValue(EDITS, {}) }
        for (const id of ids) if (left[id]?.at === mine[id].at) delete left[id]
        GM_setValue(EDITS, left)
        return
      }
    } catch (e) { /* not saved: the edits stay and are tried again later */ } finally { pushing = false }
  }
  pushEdits()
  // A dance named in the song title ("Östgöta-Hambo", "Waltz #2") is added to its dances.
  const TITLE_DANCES = [[/\b(waltz|valse?|vals)\b/i, 'Waltz'], [/\bhambo\b/i, 'Hambo'], [/\bpolka\b/i, 'Polka'],
    [/\bmazur(ka|ek)\b/i, 'Mazurka'], [/\bschottis(che|ch)\b/i, 'Schottische'], [/\bpolska\b/i, 'Polska'],
    [/\bblues\b/i, 'Blues'], [/\btango\b/i, 'Tango'], [/\bswing\b/i, 'Swing'], [/\bfox ?trot\b/i, 'Foxtrot'],
    [/\btwo[- ]step\b/i, 'Two-Step'], [/\bcha[- ]cha\b/i, 'Cha-Cha'], [/\brumba\b/i, 'Rumba'], [/\bsamba\b/i, 'Samba']]
  const fromTitle = (t, d) => TITLE_DANCES
    .filter(([re, name]) => re.test(t || '') && !(d || '').toLowerCase().includes(name.toLowerCase()))
    .map(([, name]) => name)
  // Labels you set in Spotify (edits) come first, then your catalog, then shared data.
  let edits = GM_getValue(EDITS, {})
  const entry = (id, title) => {
    const x = edits[id], u = cat?.db?.[id] || {}, h = shared.songs[id] || {}
    let known = u.d || h.d || '', b = u.b || h.b || '', src = u.b ? u.src : h.src
    if (x && typeof x.d === 'string') known = x.d
    if (x && x.b !== undefined) { b = x.b; src = x.src }
    const guessed = x && typeof x.d === 'string' ? [] : fromTitle(title || u.t || h.t, known)
    const d = [known, ...guessed].filter(Boolean).join('/')
    return d || b ? { d, b, src, mine: !!(x || u.d || u.b), guessed } : null
  }

  // BPM estimates from ReccoBeats for songs without a saved BPM. Kept apart from the catalog;
  // a miss is remembered for 30 days so the same song isn't looked up on every visit.
  const EST = 'estimates', MONTH = 30 * 864e5
  let est = GM_getValue(EST, {})
  const want = new Set(), asking = new Set()
  let busy = false
  const needsLookup = id => !asking.has(id) && !entry(id)?.b && !(est[id] && (est[id].b || Date.now() - est[id].at < MONTH))
  function lookup() {
    if (busy || !want.size) return
    busy = true
    const ids = [...want].slice(0, 20)
    ids.forEach(id => { want.delete(id); asking.add(id) })
    GM_xmlhttpRequest({
      method: 'GET',
      url: 'https://api.reccobeats.com/v1/audio-features?ids=' + ids.join(','),
      timeout: 15000,
      onload: r => {
        const found = {}
        if (r.status === 200) {
          try {
            for (const f of JSON.parse(r.responseText).content || []) {
              const k = String(f.href || '').match(/track\/([A-Za-z0-9]{22})/)?.[1] || f.spotifyId
              if (k && Number(f.tempo) > 0) found[k] = Math.round(Number(f.tempo) * 10) / 10
            }
          } catch (e) { /* unreadable reply: treated as no result */ }
          const next = { ...GM_getValue(EST, {}) }
          for (const id of ids) next[id] = { b: found[id] || 0, at: Date.now() }
          GM_setValue(EST, next)
          est = next
        }
        ids.forEach(id => asking.delete(id))
        done(r.status === 429 ? 30000 : 700)
      },
      onerror: () => { ids.forEach(id => asking.delete(id)); done(30000) },
      ontimeout: () => { ids.forEach(id => asking.delete(id)); done(30000) }
    })
  }
  function done(wait) { busy = false; all(); setTimeout(lookup, wait) }

  const style = document.createElement('style')
  style.textContent = `
    .sl-chip{display:inline-block;margin-left:8px;padding:0 6px;border-radius:4px;font:600 11px/16px system-ui,sans-serif;white-space:nowrap;vertical-align:middle;letter-spacing:.01em}
    .sl-known{background:#1f3b38;color:#e8fff9}
    .sl-part{background:#3a3424;color:#ffe9b0}
    .sl-none{background:transparent;color:#8a8a8a;border:1px solid #444}
    .sl-chip{cursor:pointer}.sl-chip:hover{outline:1px solid #ffffff80}
    .sl-pop{position:fixed;z-index:99999;width:340px;padding:14px;border-radius:8px;background:#282828;color:#fff;box-shadow:0 12px 32px #000a;font:13px/1.4 system-ui,sans-serif}
    .sl-pop h3{margin:0 0 10px;font:700 14px system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .sl-pop .sl-ds{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
    .sl-pop .sl-ds button{padding:3px 9px;border:1px solid #555;border-radius:12px;background:none;color:#ddd;font:12px system-ui,sans-serif;cursor:pointer}
    .sl-pop .sl-ds button.on{background:#1ed760;border-color:#1ed760;color:#000;font-weight:600}
    .sl-pop input{box-sizing:border-box;padding:6px 8px;border:1px solid #555;border-radius:4px;background:#121212;color:#fff;font:13px system-ui,sans-serif}
    .sl-pop .sl-d{width:100%;margin-bottom:10px}
    .sl-pop .sl-row{display:flex;align-items:center;gap:6px}
    .sl-pop .sl-b{width:80px}
    .sl-pop .sl-note{margin:4px 0 12px;color:#a7a7a7;font-size:12px}
    .sl-pop button.sl-x{padding:5px 9px;border:1px solid #555;border-radius:4px;background:none;color:#ddd;cursor:pointer}
    .sl-pop .sl-go{display:flex;justify-content:flex-end;gap:8px}
    .sl-pop .sl-go button{padding:7px 16px;border:0;border-radius:16px;font:700 13px system-ui,sans-serif;cursor:pointer}
    .sl-pop .sl-save{background:#1ed760;color:#000}.sl-pop .sl-cancel{background:none;color:#fff}
    .sl-lead{margin:0 8px 0 0!important}
    .sl-in{margin-left:6px;color:#1ed760;font:700 11px system-ui,sans-serif}`
  document.head.appendChild(style)

  function chipFor(id, title) {
    let m = entry(id, title)
    const e = est[id]?.b
    if (e && !m?.b) m = { ...m, d: m?.d || '', b: e, src: 'Estimate' }
    const el = document.createElement('span')
    el.className = 'sl-chip'
    if (!m || (!m.d && !m.b)) {
      el.classList.add('sl-none')
      el.textContent = 'add dance'
      el.title = 'No dance or BPM known for this song. Click to add.'
      return el
    }
    const bpm = m.b ? (m.src === 'Estimate' ? '~' : '') + Math.round(m.b) + ' BPM' : 'BPM?'
    const meter = m.d ? meterOf(m.d) : ''
    el.classList.add(m.d && m.b ? 'sl-known' : 'sl-part')
    el.textContent = [m.d || 'dance?', bpm, meter].filter(Boolean).join(' · ')
    el.title = (m.src === 'Estimate' ? '~ means the BPM is an estimate. ' : '') + (m.guessed?.length ? m.guessed.join(' and ') + ' taken from the title. ' : '') + (m.mine ? 'From your set list catalog.' : m.guessed?.length && !m.src ? '' : 'From the online catalog.') + ' Click to edit.'
    return el
  }

  // Editor: click a label to set dances and correct the BPM.
  const COMMON = ['Waltz', 'Cross-Step Waltz', 'Rotary Waltz', 'Polka', 'Hambo', 'Schottische', 'Mazurka', 'Swing',
    'West Coast Swing', 'Blues', 'Fusion', 'Tango', 'Foxtrot', 'Two-Step']
  const split = d => String(d || '').split('/').map(v => v.trim()).filter(Boolean)
  const danceNames = () => {
    const seen = new Set(COMMON)
    for (const m of [...Object.values(cat?.db || {}), ...Object.values(edits)]) split(m.d).forEach(v => seen.add(v))
    return [...seen]
  }
  let pop = null
  const close = () => { pop?.remove(); pop = null }
  const quiet = el => ['click', 'dblclick', 'mousedown', 'mouseup', 'pointerdown', 'keydown', 'keyup', 'keypress']
    .forEach(t => el.addEventListener(t, e => e.stopPropagation()))
  document.addEventListener('mousedown', e => { if (pop && !pop.contains(e.target)) close() }, true)
  addEventListener('keydown', e => { if (pop && e.key === 'Escape') close() }, true)

  function openEditor(chip, id, title, artist) {
    close()
    const m = entry(id, title) || {}
    const e = est[id]?.b
    const b0 = m.b || e || '', src0 = m.b ? m.src : e ? 'Estimate' : ''
    pop = document.createElement('div')
    pop.className = 'sl-pop'
    pop.innerHTML = '<h3></h3><div class="sl-ds"></div><input class="sl-d" placeholder="Dances, separated by /">' +
      '<div class="sl-row"><span>BPM</span><input class="sl-b" type="number" min="0" step="0.1">' +
      '<button class="sl-x" data-f="2">×2</button><button class="sl-x" data-f="0.5">÷2</button></div>' +
      '<div class="sl-note"></div><div class="sl-go"><button class="sl-cancel">Cancel</button><button class="sl-save">Save</button></div>'
    const $ = q => pop.querySelector(q)
    $('h3').textContent = title
    const dIn = $('.sl-d'), bIn = $('.sl-b')
    dIn.value = (m.d || '').split('/').join(' / ')
    bIn.value = b0 ? Math.round(b0 * 10) / 10 : ''
    $('.sl-note').textContent = !b0 ? 'No BPM found for this song.' : src0 === 'Estimate' ? 'BPM estimated by ReccoBeats. Correct it if it\'s off.' : 'BPM from your labels.'
    const sync = () => {
      const on = split(dIn.value).map(v => v.toLowerCase())
      pop.querySelectorAll('.sl-ds button').forEach(btn => btn.classList.toggle('on', on.includes(btn.textContent.toLowerCase())))
    }
    for (const name of danceNames()) {
      const btn = document.createElement('button')
      btn.textContent = name
      btn.onclick = () => {
        const list = split(dIn.value), i = list.findIndex(v => v.toLowerCase() === name.toLowerCase())
        i < 0 ? list.push(name) : list.splice(i, 1)
        dIn.value = list.join(' / ')
        sync()
      }
      $('.sl-ds').appendChild(btn)
    }
    dIn.oninput = sync
    pop.querySelectorAll('[data-f]').forEach(btn => { btn.onclick = () => { if (Number(bIn.value)) bIn.value = Math.round(bIn.value * btn.dataset.f * 10) / 10 } })
    const save = () => {
      const x = { t: title, a: artist, d: split(dIn.value).join('/'), at: Date.now() }
      const b = Number(bIn.value) || ''
      if (String(b) !== String(b0 ? Math.round(b0 * 10) / 10 : '')) { x.b = b; x.src = b ? 'Edited' : '' }
      else if (src0 === 'Estimate') { x.b = b0; x.src = 'Estimate' }
      edits = { ...GM_getValue(EDITS, {}), [id]: x }
      GM_setValue(EDITS, edits)
      close()
      all()
      pushEdits()
    }
    $('.sl-save').onclick = save
    $('.sl-cancel').onclick = close
    pop.addEventListener('keydown', e => { if (e.key === 'Enter') save() })
    quiet(pop)
    sync()
    document.body.appendChild(pop)
    const r = chip.getBoundingClientRect(), h = pop.offsetHeight
    pop.style.left = Math.max(8, Math.min(r.left, innerWidth - 348)) + 'px'
    pop.style.top = (r.bottom + 6 + h < innerHeight ? r.bottom + 6 : Math.max(8, r.top - 6 - h)) + 'px'
    dIn.focus()
  }

  function label(row) {
    const link = row.querySelector('a[href^="/track/"]')
    const id = link?.getAttribute('href').split('/')[2]?.split('?')[0]
    if (!id) return
    const title = link.textContent.trim()
    if (needsLookup(id)) want.add(id)
    const key = id + '|' + JSON.stringify(entry(id, title)) + '|' + (est[id]?.b || '') + '|' + !!cat?.inList?.includes(id)
    if (row.dataset.slKey === key) return
    row.dataset.slKey = key
    row.querySelectorAll('.sl-chip,.sl-in').forEach(x => x.remove())
    // Put the label on the artist line, which every track list shows, so rows keep their height.
    const artist = link.parentElement.querySelector('a[href^="/artist/"]')
    const line = artist ? artist.parentElement : link.parentElement
    const chip = chipFor(id, title)
    quiet(chip)
    chip.addEventListener('click', () => openEditor(chip, id, title, artist?.textContent.trim() || ''))
    // On the artist line the label goes first, so a long artist name can't push it out of view.
    const put = el => artist ? line.insertBefore(el, artist) : line.appendChild(el)
    if (artist) chip.classList.add('sl-lead')
    put(chip)
    if (cat?.inList?.includes(id)) {
      const tick = document.createElement('span')
      tick.className = 'sl-in' + (artist ? ' sl-lead' : '')
      tick.textContent = '✓ in set list'
      put(tick)
    }
  }

  const all = () => { document.querySelectorAll('[data-testid="tracklist-row"]').forEach(label); lookup() }
  let queued = false
  new MutationObserver(() => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; all() })
  }).observe(document.body, { childList: true, subtree: true })
  GM_addValueChangeListener(STORE, (_k, _old, next) => { cat = next; all() })
  GM_addValueChangeListener(SHARED, (_k, _old, next) => { shared = next || { songs: {}, at: 0 }; all() })
  GM_addValueChangeListener(EDITS, (_k, _old, next) => { edits = next || {}; all() })
  GM_addValueChangeListener(EST, (_k, _old, next) => { est = next || {}; all() })
  all()
})()
