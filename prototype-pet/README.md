# SAVORA Pet Room — isolated 3D prototype

A standalone Three.js sandbox in `prototype-pet/`. It is not imported by the SAVORA app and does not change app navigation, purchases, dreams, tasks, points, or user data.

## Open

Published with the SAVORA GitHub Pages site at `/prototype-pet/`. Three.js 0.170.0 and OrbitControls are loaded from unpkg, so an internet connection is required.

## Animals

- Maine Coon: natural brown tabby / cream fur palette, ruff, ear tufts and tail motion.
- White macaw “Bananchik”: white plumage, dark beak, wing flapping and perch.
- Sea turtle: olive shell, flippers and swimming motion.
- Koi carp: white body with orange-red patches, tail/fins animation in a glass aquarium.
- Snake: olive scales, pale underside and subtle body motion.

These are procedural low-poly prototype models made from Three.js geometry, not final production-quality sculpted assets.

## Interiors

Six selectable room styles: cozy attic, country cottage, boho workshop, industrial loft, warm Japandi, and cool minimalism. Palette, furniture and decor change with the selected style.

## Lighting

Ambient/daylight changes using the device's local clock (morning, day, sunset, night). Optional colored accent light can be switched on/off and its color selected.

## Interaction

Touch/mouse orbit camera, animal selector, interior selector, lighting controls, care actions, needs, care points, levels and local progress persistence (`savora-pet-prototype`).

## Not integrated

No SAVORA Points synchronization, purchases, tasks, accounts, cloud saves or monetization. This remains a separate prototype until visual quality and gameplay are approved.
