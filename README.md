# dcl-reels

The daily Deep Creek Lake reels, served free through jsDelivr to the website and to guest guides.

- **Quick Skinny Dip:** daily at noon (from Jan 1, 2027)
- **Deep Dive:** daily at 4:30 PM

Full spec: the **Reel-Feed-Handoff** doc in the DCL-Tourism-Site Claude project. The short version is below.

## For each reel, push to `reels/`

| File | What |
|---|---|
| `<id>.mp4` | Web version, same cut as Facebook/Instagram. H.264 + AAC, 1080×1920, `+faststart`, **8 MB max** |
| `<id>-guide.mp4` | Guide version: **no end card, no website or social mentions, no lodging**. Skip it if the web version already meets this, and point `guideFile` at the web file |
| `<id>.jpg` | Poster frame, 1080×1920, under 300 KB |
| `<id>.vtt` | Captions (WebVTT) |
| `<id>.txt` | Voiceover script, plain text |

`<id>` is `YYYY-MM-DD-skinny-dip` or `YYYY-MM-DD-deep-dive`.

Then update `reels/latest.json`: newest first, **2 reels per slot at most**, and delete older files in the same commit.

```json
{
  "updated": "2026-12-16T16:35:00-05:00",
  "reels": [{
    "id": "2026-12-16-deep-dive", "slot": "deep-dive",
    "title": "Deep Dive — Wednesday, December 16",
    "summary": "Today's catches: weather, tonight's events, and deals.",
    "publishedAt": "2026-12-16T16:30:00-05:00",
    "expiresAt":   "2026-12-17T16:30:00-05:00",
    "durationSec": 83,
    "webFile": "2026-12-16-deep-dive.mp4", "guideFile": "2026-12-16-deep-dive-guide.mp4",
    "poster": "2026-12-16-deep-dive.jpg", "captions": "2026-12-16-deep-dive.vtt", "script": "2026-12-16-deep-dive.txt",
    "guideSafe": true,
    "mentions": ["Firewater Kitchen & Bar"]
  }]
}
```

- `expiresAt` is when the next reel in the same series is due: noon the next day for Skinny Dip, 4:30 PM the next day for Deep Dive.
- `guideSafe: false` keeps a reel off guest guides (website only).
- `mentions` are business names spelled exactly as on the site.

## Done for you, so no action needed
- Each push is checked by `scripts/check-reels.mjs`: files exist, sizes, captions, at most 2 per slot. If the check passes, the CDN copy of `latest.json` is refreshed. You don't need to purge it yourself.
- Every Monday at about 3 AM the history is wiped down to one commit, so the repo stays small.
