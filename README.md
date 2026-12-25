# Set list

Build set lists for social dances. Pick songs in Spotify, then use this page to label each song's dances and BPM, put the evening in order, check the sets for balance, and print the set list for the wall.

**Open it:** https://morganvenable.github.io/dance-program/

## What it does

- **Remembers songs.** Each song's dances and BPM are saved once and reused in every set list. A song can have several dances, such as `Waltz / Fusion`. **Tonight** changes the dance for one set list only.
- **Finds tempos.** **Find missing BPM** gets estimates from ReccoBeats. **Tap** counts tempo from the spacebar, and ×2, ÷2, ×3 and ÷3 fix half-time and double-time readings.
- **Keeps Spotify in step, only when you ask.**
  - **Get new songs from Spotify** adds songs you put on the playlist and removes songs you deleted there, after asking. Your order is kept.
  - **Send order to Spotify** shows the changes, then reorders the playlist to match your set list and checks the result. It never adds or removes songs.
  - Breaks, dances and BPM stay in your browser.
- **Checks sets.** It warns about fast songs back to back, too many of one dance in a row, a waltz share that's too high or too low, and sets with too many fast songs or no slow one. Limits and tempo bands are editable. The defaults come from Richard Powers' and Stanford Dancebreak's social-dance DJ guidance; blues and fusion are left for you to set.
- **Prints** on Letter landscape, two sets per page.

## BPM sources

**Find missing BPM** asks these in turn, moving on only for songs still without a BPM:

1. [ReccoBeats](https://reccobeats.com), for songs with Spotify IDs.
2. [Deezer](https://www.deezer.com), by ISRC when the catalog has one, otherwise by title and artist. No key needed.
3. [GetSongBPM](https://getsongbpm.com), by title and artist. Optional: it needs a free key from [getsongbpm.com/api](https://getsongbpm.com/api), pasted under **GetSongBPM key** on the page.

All of them give estimates; check them by ear.

## Dances and BPM in Spotify

[setlist.user.js](https://morganvenable.github.io/dance-program/setlist.user.js) is a Tampermonkey script for Chrome. Opening that link with Tampermonkey installed offers to install it. The script loads the current overlay from this site each time a page opens, so changes arrive without reinstalling. While you browse the Spotify web player, each track row shows the song's dances, BPM and meter from your catalog. Songs you haven't labelled use the [shared song data](data/) when it has them. Songs without a BPM get an estimate from [ReccoBeats](https://reccobeats.com), marked `~`. Songs with neither show "add dance", and songs already in your set list are ticked. Click a label to set the song's dances or correct its BPM; the next time this page is open, those labels are added to your catalog. Meter is inferred from the dance name; no public source gives a song's time signature.

The script picks up labels from this page at morganvenable.github.io, and from a copy saved on your computer as `DanceProgram.html` or `setlist….html`. For a saved copy, turn on "Allow access to file URLs" for Tampermonkey in `chrome://extensions`. Labels from every copy are combined; opening an empty copy doesn't remove any. Open the copy you edited after a change so Spotify sees it. The script doesn't work in the Spotify desktop app.

## Your data

Dances and BPM live online in [data/songs.json](data/songs.json), the shared song catalog. Anyone can read it; the page and the Spotify script load it when they open. To save changes, connect GitHub on the page with a token that can write to this repository. The page then saves each change to `songs.json`, and the Spotify script picks up the token and saves labels you set in Spotify the same way. Without a token, changes stay in your browser and are saved online once you connect.

Your set list itself (order, breaks, title) stays in your browser. **Download JSON backup** and **Merge backup** move it between browsers, and in Chrome or Edge you can link a JSON file that saves automatically.

## Connecting Spotify

1. In the [Spotify developer dashboard](https://developer.spotify.com/dashboard), create an app that uses the Web API.
2. Add `https://morganvenable.github.io/dance-program/` as a redirect URI.
3. Paste the app's client ID into the page. It's stored only in your browser.

Connecting also allows playback: with Spotify Premium, **Play set list** and the ▶ on each row play songs in set-list order right in the page, and Tap plays the song it's timing. Playback needs an internet connection; for offline playback, download the playlist in the Spotify app. No client secret is needed. While a Spotify app is in development mode, only people added as users in its dashboard can sign in.

## Shared song data

[data/songs.json](data/songs.json) is the CC0 catalog of songs for social dancing: each song's dances and BPM and which DJs' set lists they came from. See [data/README.md](data/README.md).

## License

[CC0 1.0](LICENSE): public domain. The example set list includes song titles and artists only, with no audio.
