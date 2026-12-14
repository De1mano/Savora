# SAVORA Pet Room — isolated prototype

This is a standalone 3D pet-care prototype. It is intentionally not imported by the SAVORA app and does not modify app navigation, purchases, dreams, points, or local data.

## Run

Open `index.html` from a local web server or GitHub Pages. The prototype loads Three.js 0.170.0 and OrbitControls from unpkg, so an internet connection is currently required.

## Prototype scope

- Stylized 3D cat and a small room built from Three.js geometry.
- Touch/mouse orbit camera.
- Feed, pet, play, clean, and sleep interactions.
- Basic hunger, mood, cleanliness, energy, care points, and level.
- Local progress saved under `savora-pet-prototype` in browser localStorage.

## Not yet part of SAVORA

No integration with SAVORA Points, dreams, tasks, or user data. No purchases or monetization. This folder is a sandbox for visual and gameplay iteration before any later integration.
