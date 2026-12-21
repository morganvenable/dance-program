# Dance Program

A single-page editor for social-dance DJs. You choose songs in Spotify. Then you label each recording with its dance styles and BPM, put the evening in order, check that each set is balanced, and print a wall program showing each song's dance and tempo.

Open the editor: **https://morganvenable.github.io/dance-program/** (served by GitHub Pages from `index.html`)

## What it does

- **Catalog.** You label each recording once, with one or more dance styles (`Waltz / Fusion`) and a BPM. Every later program reuses the label. **Tonight** changes the dance for one song in one program without changing the catalog.
- **Tempo help.** **Find missing BPM** asks ReccoBeats for estimates. **Tap** lets you tap the tempo with the spacebar, and ×2 / ÷2 / ×3 / ÷3 fix half- and double-time readings.
- **Spotify sync, always manual.**
  - **Get new songs from Spotify** brings in songs you added to the playlist and removes ones you deleted there, after you confirm. Your order stays the same.
  - **Send order to Spotify** previews the reorder, then reorders the playlist to match the editor and reads it back to check. It never adds or removes songs.
  - Breaks, dance labels and BPM never leave your browser.
- **Set checks.** Warnings appear when:
  - two fast songs play back to back;
  - one dance plays too many times in a row;
  - a set's waltz share is too high or too low;
  - a set has too many fast songs or no slow one.

  You can edit every limit and tempo band. The defaults come from published social-dance DJ guidance (Richard Powers' DJ tips and Stanford Dancebreak's DJ guidelines). Blues and fusion are left for you to set.
- **Printing.** The program prints on Letter landscape, two sets per page.

## Your data

Everything is stored in your browser. In Chrome or Edge you can also link a JSON catalog file, for example in a synced Drive or Documents folder, and the editor saves to it automatically. **Download JSON backup** and **Merge backup** move a catalog between browsers or computers. A different web address has separate browser storage, so take a backup before switching from one copy of the editor to another.

## Connecting Spotify

1. In the [Spotify developer dashboard](https://developer.spotify.com/dashboard), create an app that uses the Web API.
2. Add the editor's address, shown under **Connect Spotify**, as a redirect URI.
3. Paste the app's client ID into the editor. It is stored only in your browser.

Sign-in uses PKCE, so no client secret is needed. While a Spotify app is in development mode, only the users added to it in the dashboard can sign in.

If you open `index.html` straight from disk, the editor uses `http://127.0.0.1:8765/` as the redirect URI. After you approve access, copy the address from the new tab back into the editor.

## Community song data

`data/` will hold a shared, CC0-licensed dataset of song metadata for social dancing. It covers each track's dance styles, BPM and meter, plus which DJ set lists each value came from. See [data/README.md](data/README.md).

## License

[CC0 1.0](LICENSE), dedicated to the public domain. The example program lists real song titles and artists. Those are facts and include no audio.
