# Community song data (planned)

This folder will hold a shared catalog of recordings that suit social dancing. Each recording has its dance styles, tempo and meter, so a DJ can find usable songs with that work already done. The data is released under CC0.

## Principles

- **A song can have several dance styles.** Every style that a source labelled the song with is kept, together with how many sources support it.
- **Every value says where it came from.** A dance tag, BPM or meter comes from a source: a DJ's set list, a style playlist or an individual contributor, along with how it was measured (tapped, edited or estimated).
- **Consent first.** A DJ's set list is included only with that DJ's permission. Each DJ chooses how they are credited: by name, by handle, or anonymously. No contact details are stored.
- **Facts only.** Records hold Spotify track IDs, ISRCs, titles, artists and durations. No audio is stored.

## Draft record shape

```json
{
  "spotify": "4LIFyLAf6BCfgLi5Xq62mh",
  "isrc": "<ISRC of this recording>",
  "title": "Bluebird",
  "artist": "Sara Bareilles",
  "dances": [{"dance": "Waltz", "sources": ["dj:example-1", "list:example-2"]}],
  "bpm": [{"value": 112, "how": "tapped", "source": "dj:example-1"}],
  "meter": [{"value": "3/4", "source": "dj:example-1"}]
}
```

This shape is a draft. The file format, the shared list of dance names and the way contributions are submitted will be settled before the first data is added.
