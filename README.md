# Organoid portfolio

A playable 3D portfolio by **Melinda Szegedi**. You start as an induced pluripotent stem cell inside a fluorescently stained organoid. Swim through the tissue to find my projects, and pick up growth factors to decide what you become.

**Play:** https://melindaszegedi.github.io/organoid-portfolio/
**Start page:** https://melindaszegedi.github.io/ (choose the official portfolio or this game)

## How it plays

- **Swim:** WASD or the arrow keys, or hold and drag. Shift sprints.
- **Projects:** 16 landmarks in four zones (Research, Ventures, Code & tools, Beyond the bench). Swim into one to open its card, or press P for the full list.
- **Differentiate:** each molecule nudges a lineage. Reach 100 and the cell commits to one of seven fates: neuron, astrocyte, brain endothelial cell, cardiomyocyte, chondrocyte, blood stem cell or enterocyte.
  - Sprinting puts the cell under fluid shear stress, which pushes it toward endothelial.
  - Clicking the cell compresses it, which pushes it toward chondrocyte.
- **Reprogram:** "Back to pluripotent stem cell" (or R) resets the cell with OCT4, SOX2, KLF4 and c-MYC.
- **Microscope controls:** DAPI, actin, molecule and ECM channel toggles, a minimap (click a dot to swim there) and a scale bar.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The game page and its HUD |
| `game.js` | Game engine: scene, cells, differentiation, landmarks, sound |
| `data.js` | **All portfolio content.** Edit this to change projects, links and cell types |

There is no build step. The page loads [three.js](https://threejs.org) r170 from jsDelivr and the Audiowide font from Google Fonts.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening the files directly with `file://` will not work, because the game uses ES modules.)

## Credits

- Rendering: three.js (MIT) with UnrealBloomPass for the fluorescence glow
- Titles: Audiowide by Astigmatic (SIL Open Font License); text in Arial
- Music and sound effects are generated live with the Web Audio API
- Inspired by Bruno Simon's driving portfolio
