# SFX FORGE — AI Sound Effects Generator

A single-page tool that turns a written description into a generated sound effect and lets you download the result. English and Arabic UI.

## What it does
- Describe a sound in text (for example "heavy thunderstorm rain on a metal roof") and generate it
- Ready-made presets for common effects: explosions, laser blasts, glass shattering, thunder, UI jingles, glitches and more
- Controls for clip length (or auto duration) and for how strongly the prompt steers the result
- Plays the generated clip in the page and offers a download button
- Clear status messages for a missing key, an empty prompt, a failed generation or missing API permissions

## Stack
- HTML5, CSS3, vanilla JavaScript
- Calls the ElevenLabs sound-effects API from the browser; the API key sits in `app.js`

## Run it
Open `index.html` in a browser, or serve the folder with `python3 -m http.server 8000`.

A valid ElevenLabs key with sound-effects access is required for generation. The key is currently written into `app.js`; move it into your own configuration before deploying this anywhere public.

## Files
- `index.html` — layout and controls
- `style.css` — visual design
- `app.js` — translations, presets, API call, audio playback
