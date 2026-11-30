# Music (not included)

The film uses **"Brand New Beginning" by Oman**, from Epidemic Sound. Epidemic's licence doesn't allow sharing the raw track, so it isn't in this repo; the rendered films in `final/` already include it.

To rebuild the film, download the track from an Epidemic Sound account whose plan covers business use, then convert it to `brand-new-beginning.wav` in this folder:

```sh
ffmpeg -i "ES_Brand New Beginning - Oman.mp3" -ar 48000 -ac 2 -c:a pcm_f32le brand-new-beginning.wav
```
