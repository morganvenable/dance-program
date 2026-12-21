# Shared song data (planned)

This folder will hold a shared catalog of songs for social dancing, with each song's dances, BPM and meter already worked out. The data is released under CC0.

## Principles

- **Songs can have several dances.** Every dance a source gave it is kept, with the number of sources that agree.
- **Every value says where it came from.** Each dance, BPM or meter value comes from a source: a DJ's set list, a style playlist or an individual contributor, along with how it was measured (tapped, edited or estimated).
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
