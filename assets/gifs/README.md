# Demo GIFs

Drop animated GIF files here named after the exercise id from [`js/exercises.js`](../js/exercises.js).

When a file exists at the expected path, the library and session screens will show it automatically. Otherwise they fall back to an inline SVG pictogram.

## Expected filenames

| Exercise id     | File                          |
| --------------- | ----------------------------- |
| `deadhang`      | `deadhang.gif`                |
| `activehang`    | `activehang.gif`              |
| `scappull`      | `scappull.gif`                |
| `invrow`        | `invrow.gif`                  |
| `ringrow`       | `ringrow.gif`                 |
| `bandassist`    | `bandassist.gif`              |
| `ringassist`    | `ringassist.gif`              |
| `chairassist`   | `chairassist.gif`             |
| `negative`      | `negative.gif`                |
| `jumpneg`       | `jumpneg.gif`                 |
| `isotop`        | `isotop.gif`                  |
| `hollow`        | `hollow.gif`                  |
| `deadbug`       | `deadbug.gif`                 |
| `scappush`      | `scappush.gif`                |
| `test`          | `test.gif`                    |

## Sourcing tips

- Aim for 16:10 aspect ratio, ~3–6 seconds, ≤ 500 KB.
- Show the full range of motion, viewed from the side.
- Prefer Creative Commons or self-recorded clips.
- Optimise with `ffmpeg` or [ezgif.com](https://ezgif.com) before committing.

## Replacing with WebP / MP4 later

If you want smaller, sharper clips, update the `gif` field for each entry in [`js/exercises.js`](../js/exercises.js) to point to your `.webp` or `.mp4`. The `<img>` tag will still work for `.webp`; for `.mp4` you'd swap to a `<video>` element (small library change).
