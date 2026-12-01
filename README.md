# Piano Note Reader

Practice reading notes on the treble and bass staff and finding them on a piano keyboard.
A note (or a triad) is shown on the staff; tap the matching key. Works in the browser,
installs on a phone as an app, and runs offline once installed.

Built with React (Create React App), [VexFlow](https://www.vexflow.com/) for the staff and
[Tone.js](https://tonejs.github.io/) for sound.

## Run it on your computer

```
npm install
npm start          # http://localhost:3000
npm run build      # production build into build/
```

## Put it on your phone (GitHub Pages)

The app is a PWA (web app manifest + service worker), so it is "installed" from a web address.
`package.json` has `"homepage": "."`, so the build works from any sub-path such as
`https://<user>.github.io/note_learn/`.

### Option A: one command from your PC

1. Push the code to GitHub (`main` branch).
2. Run `npm run deploy`. This builds the app and publishes `build/` to a `gh-pages` branch.
3. On GitHub: **Settings → Pages → Build and deployment → Deploy from a branch →
   `gh-pages` / `(root)` → Save**.
4. After a minute the app is at `https://<user>.github.io/note_learn/`.
   Run `npm run deploy` again whenever you change something.

### Option B: automatic deploy on every push (GitHub Actions)

1. Create the folder `.github/workflows/` and move `docs/github-pages-workflow.yml` there
   (as `pages.yml`).
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` now builds and publishes the site. No `gh-pages` branch is needed.

### Install on the phone

- **Android (Chrome):** open the address, tap **Install as app** on the start screen
  (or the browser menu → *Install app*).
- **iPhone (Safari):** open the address, tap **Share → Add to Home Screen**.

It then opens full-screen like a normal app and works without a connection after the first load.
Pages is free for public repositories.

## Notes

- The keyboard covers C2–C6, which is all the exercises use, and scrolls sideways on a phone.
  Landscape shows more keys at once. If you add exercises with a wider range, change `KEY_MIN` /
  `KEY_MAX` in `src/PianoKeyboard.tsx`.
- `public/service-worker.js` caches the app for offline use. After a deploy, the new version is
  picked up the next time the app is opened with a connection.
- On older iPhones, sound is muted while the ring/silent switch is on silent.
