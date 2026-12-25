# Shared song data

`songs.json` is a shared catalog of songs for social dancing, with each song's dances and BPM already worked out. The data is released under CC0. The set list page and the Spotify script read it, and save to it through GitHub's API when a GitHub token with write access is connected. Every change is a commit, so the history shows who changed what.

## songs.json

Songs are keyed by Spotify track ID:

```json
"4LIFyLAf6BCfgLi5Xq62mh": {"t": "Bluebird", "a": "Sara Bareilles", "isrc": "USSM11001703",
  "d": "Cross-Step Waltz", "b": 94, "src": "DJ", "from": ["dj-1"]}
```

`d` is one or more dances separated by `/`. `b` is BPM; `src` is `DJ` when a DJ set it and `Estimate` when it came from a database such as ReccoBeats or Deezer. `from` lists the sources, described under `sources`.

It started from one DJ's set list of 37 songs.

## Principles

- **Songs can have several dances.** Every dance a source gave it is kept, with the number of sources that agree.
- **Every value says where it came from.** Each dance, BPM or meter value comes from a source: a DJ's set list, a style playlist or an individual contributor, along with how it was measured (tapped, edited or estimated).
- **Consent first.** A DJ's set list is included only with that DJ's permission. Each DJ chooses how they are credited: by name, by handle, or anonymously. No contact details are stored.
- **Facts only.** Records hold Spotify track IDs, ISRCs, titles, artists and durations. No audio is stored.

## Planned record shape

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

This richer shape, a shared list of dance names and a way to submit contributions are still to be settled.
