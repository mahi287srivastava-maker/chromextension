# Tab Battle Royale — Assets & Customization Guide

Welcome to the **Tab Battle Royale** asset vault! This folder contains the icons, pixel art sprites, and customization points for your Tamagotchi browser companion.

---

## 🚀 How to Load the Extension in Google Chrome

1. Open Google Chrome.
2. In the address bar, type `chrome://extensions/` and press **Enter**.
3. In the top-right corner, toggle **Developer mode** to **ON**.
4. In the top-left corner, click the **Load unpacked** button.
5. Select the root folder of this project (`chromextension`).
6. You will see **Tab Battle Royale** appear in your extension list! Click the puzzle icon in Chrome's toolbar and pin **Tab Battle Royale** for quick access.

---

## 👾 Included Sprites & Icons

- `icon16.png`, `icon48.png`, `icon128.png`: Extension toolbar and management icons.
- `monster-happy.svg`: Rendered when your open tab count is within safe limits (≤ 8 tabs).
- `monster-hungry.svg`: Rendered when open tabs exceed the safe limit by 1–2 tabs.
- `monster-starving.svg`: Rendered when tabs pile up significantly (≥ 3 over limit).

---

## 🎨 How to Swap in Custom Monster Sprites

You can easily replace the pixel monster with your own sprites, GIFs, or characters:

1. **Option A: Replace Existing SVGs**
   - Keep the file names `monster-happy.svg`, `monster-hungry.svg`, and `monster-starving.svg`.
   - Overwrite them with your own SVG illustrations or export pixel art from editors like [Aseprite](https://www.aseprite.org/) or [Piskel](https://www.piskelapp.com/).

2. **Option B: Use Animated PNGs or GIFs**
   - Save your sprite files into this `assets/` directory (e.g., `monster-happy.gif`, `monster-eating.gif`).
   - In `content.js` and `popup.js`, locate the `MONSTER_SVGS` object and update the `src` attribute or replace the inline SVG template with:
     ```javascript
     `<img src="${chrome.runtime.getURL('assets/monster-happy.gif')}" class="monster-avatar" />`
     ```
   - Ensure the new files are listed under `web_accessible_resources` in `manifest.json`.

---

## 🔊 How to Add Custom Sounds (Chomp & Roar)

To enable 8-bit sound effects when tabs are eaten or shielded:

1. Drop your audio files into `assets/` (e.g., `chomp.mp3`, `shield.mp3`).
2. Add `"assets/*.mp3"` to `web_accessible_resources` in `manifest.json`.
3. In `background.js` or `content.js`, play the sound using the Web Audio API or HTML5 Audio:
   ```javascript
   function playSound(soundFile) {
     const audio = new Audio(chrome.runtime.getURL(`assets/${soundFile}`));
     audio.volume = 0.5;
     audio.play().catch(() => {});
   }
   ```
4. Trigger `playSound('chomp.mp3')` in `background.js` when an unshielded tab's health hits 0 and is sent to the Graveyard!
