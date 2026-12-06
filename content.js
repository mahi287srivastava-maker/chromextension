/**
 * Tab Battle Royale — Content Script (Manifest V3)
 * Dynamically renders webpage UI based on user's active theme:
 * 1. "monster": Retro pixel Tamagotchi HUD, health bar, and Monster Food prompt.
 * 2. "minimal": Modern glassmorphism toast notification and sleek corner card/pill.
 * 3. "zen": Injects nothing (silent background auto-close).
 *
 * Supports toggleable/minimizable HUD and drag-to-reposition with persistent state across tabs.
 */

(function initTabBattleRoyale() {
  if (window !== window.top) return;
  if (document.getElementById("tab-battle-royale-container")) return;

  function safeSendMessage(message, callback) {
    try {
      if (!chrome.runtime || !chrome.runtime.id) return;
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) return;
        if (typeof callback === "function") callback(response);
      });
    } catch (e) {}
  }

  function safeStorageSet(data) {
    try {
      if (!chrome.runtime || !chrome.runtime.id) return;
      chrome.storage.local.set(data, () => {
        void chrome.runtime.lastError;
      });
    } catch (e) {}
  }

  function safeStorageGet(keys, callback) {
    try {
      if (!chrome.runtime || !chrome.runtime.id) return;
      chrome.storage.local.get(keys, (stored) => {
        if (chrome.runtime.lastError) return;
        if (typeof callback === "function") callback(stored || {});
      });
    } catch (e) {}
  }

  // ── Monster SVG Art Templates ──────────────────────────────────────────

  const MONSTER_ICONS = {
    HAPPY: `
      <svg viewBox="0 0 16 16" width="34" height="34" shape-rendering="crispEdges">
        <rect x="3" y="0" width="2" height="1" fill="#eab308" />
        <rect x="11" y="0" width="2" height="1" fill="#eab308" />
        <rect x="2" y="1" width="2" height="1" fill="#eab308" />
        <rect x="12" y="1" width="2" height="1" fill="#eab308" />
        <rect x="4" y="2" width="8" height="1" fill="#0f172a" />
        <rect x="1" y="3" width="1" height="1" fill="#0f172a" />
        <rect x="14" y="3" width="1" height="1" fill="#0f172a" />
        <rect x="0" y="4" width="1" height="7" fill="#0f172a" />
        <rect x="15" y="4" width="1" height="7" fill="#0f172a" />
        <rect x="2" y="3" width="12" height="1" fill="#22c55e" />
        <rect x="1" y="4" width="14" height="5" fill="#22c55e" />
        <rect x="3" y="5" width="3" height="3" fill="#ffffff" />
        <rect x="10" y="5" width="3" height="3" fill="#ffffff" />
        <rect x="4" y="6" width="1" height="2" fill="#0f172a" />
        <rect x="11" y="6" width="1" height="2" fill="#0f172a" />
        <rect x="3" y="9" width="10" height="1" fill="#ffffff" />
        <rect x="4" y="10" width="8" height="1" fill="#ef4444" />
        <rect x="1" y="11" width="14" height="2" fill="#16a34a" />
        <rect x="2" y="13" width="3" height="2" fill="#0f172a" />
        <rect x="11" y="13" width="3" height="2" fill="#0f172a" />
      </svg>
    `,
    HUNGRY: `
      <svg viewBox="0 0 16 16" width="34" height="34" shape-rendering="crispEdges">
        <rect x="3" y="0" width="2" height="1" fill="#f97316" />
        <rect x="11" y="0" width="2" height="1" fill="#f97316" />
        <rect x="2" y="1" width="2" height="1" fill="#f97316" />
        <rect x="12" y="1" width="2" height="1" fill="#f97316" />
        <rect x="4" y="2" width="8" height="1" fill="#0f172a" />
        <rect x="1" y="3" width="1" height="1" fill="#0f172a" />
        <rect x="14" y="3" width="1" height="1" fill="#0f172a" />
        <rect x="0" y="4" width="1" height="7" fill="#0f172a" />
        <rect x="15" y="4" width="1" height="7" fill="#0f172a" />
        <rect x="2" y="3" width="12" height="1" fill="#eab308" />
        <rect x="1" y="4" width="14" height="5" fill="#eab308" />
        <rect x="3" y="5" width="3" height="3" fill="#ffffff" />
        <rect x="10" y="5" width="3" height="3" fill="#ffffff" />
        <rect x="3" y="6" width="2" height="2" fill="#0f172a" />
        <rect x="10" y="6" width="2" height="2" fill="#0f172a" />
        <rect x="3" y="8" width="10" height="1" fill="#ffffff" />
        <rect x="3" y="9" width="10" height="2" fill="#b91c1c" />
        <rect x="4" y="10" width="8" height="1" fill="#ffffff" />
        <rect x="12" y="11" width="1" height="2" fill="#38bdf8" />
        <rect x="1" y="11" width="10" height="2" fill="#ca8a04" />
        <rect x="2" y="13" width="3" height="2" fill="#0f172a" />
        <rect x="11" y="13" width="3" height="2" fill="#0f172a" />
      </svg>
    `,
    STARVING: `
      <svg viewBox="0 0 16 16" width="34" height="34" shape-rendering="crispEdges">
        <rect x="3" y="0" width="2" height="1" fill="#b91c1c" />
        <rect x="11" y="0" width="2" height="1" fill="#b91c1c" />
        <rect x="2" y="1" width="2" height="1" fill="#b91c1c" />
        <rect x="12" y="1" width="2" height="1" fill="#b91c1c" />
        <rect x="4" y="2" width="8" height="1" fill="#450a0a" />
        <rect x="1" y="3" width="1" height="1" fill="#450a0a" />
        <rect x="14" y="3" width="1" height="1" fill="#450a0a" />
        <rect x="0" y="4" width="1" height="7" fill="#450a0a" />
        <rect x="15" y="4" width="1" height="7" fill="#450a0a" />
        <rect x="2" y="3" width="12" height="1" fill="#ef4444" />
        <rect x="1" y="4" width="14" height="4" fill="#ef4444" />
        <rect x="3" y="4" width="3" height="3" fill="#fef08a" />
        <rect x="10" y="4" width="3" height="3" fill="#fef08a" />
        <rect x="4" y="5" width="2" height="2" fill="#7f1d1d" />
        <rect x="10" y="5" width="2" height="2" fill="#7f1d1d" />
        <rect x="2" y="8" width="12" height="1" fill="#ffffff" />
        <rect x="1" y="9" width="14" height="3" fill="#1c1917" />
        <rect x="3" y="9" width="2" height="1" fill="#ffffff" />
        <rect x="7" y="9" width="2" height="1" fill="#ffffff" />
        <rect x="11" y="9" width="2" height="1" fill="#ffffff" />
        <rect x="5" y="11" width="2" height="1" fill="#ffffff" />
        <rect x="9" y="11" width="2" height="1" fill="#ffffff" />
        <rect x="1" y="12" width="14" height="1" fill="#991b1b" />
        <rect x="2" y="13" width="3" height="2" fill="#450a0a" />
        <rect x="11" y="13" width="3" height="2" fill="#450a0a" />
      </svg>
    `
  };

  // ── Isolated Host Container & Shadow DOM Setup ─────────────────────────

  const host = document.createElement("div");
  host.id = "tab-battle-royale-container";
  host.style.all = "initial";
  host.style.position = "fixed";
  host.style.top = "0";
  host.style.left = "0";
  host.style.width = "0";
  host.style.height = "0";
  host.style.overflow = "visible";
  host.style.zIndex = "2147483647";

  const shadow = host.attachShadow({ mode: "open" });

  let currentRenderedTheme = null;
  let cachedPayload = null;
  let isMinimized = false;
  let savedPosition = null;

  // ── Scoped Styles for Themes ───────────────────────────────────────────

  const styleEl = document.createElement("style");
  styleEl.textContent = `
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      user-select: none;
    }

    /* Common Floating HUD Root (Draggable) */
    .tbr-hud-root {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 2147483647;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      touch-action: none;
    }

    .tbr-drag-handle {
      cursor: grab;
      user-select: none;
    }

    .tbr-drag-handle:active {
      cursor: grabbing;
    }

    /* ══════════════════════════════════════════════════
       THEME: MONSTER MODE (Retro Pixel Arcade)
       ══════════════════════════════════════════════════ */
    .theme-monster {
      font-family: 'Courier New', Courier, monospace;
    }

    .theme-monster .m-banner {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483647;
      background: #0f172a;
      color: #f8fafc;
      border: 3px solid #38bdf8;
      box-shadow: 0 8px 0 rgba(0, 0, 0, 0.8), 0 0 16px rgba(56, 189, 248, 0.4);
      padding: 12px 18px;
      display: flex;
      align-items: center;
      gap: 16px;
      animation: m-slide-down 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28);
      max-width: 90vw;
    }

    @keyframes m-slide-down {
      from { transform: translate(-50%, -100px); opacity: 0; }
      to { transform: translate(-50%, 0); opacity: 1; }
    }

    .theme-monster .m-btn {
      font-family: inherit;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      padding: 7px 12px;
      border: 2px solid #000;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      box-shadow: 2px 2px 0px #000;
      transition: all 0.1s ease;
    }

    .theme-monster .m-btn:active {
      transform: translate(2px, 2px);
      box-shadow: 0px 0px 0px #000;
    }

    .theme-monster .m-btn-vip { background: #22c55e; color: #052e16; }
    .theme-monster .m-btn-food { background: #f97316; color: #431407; }
    .theme-monster .m-btn-close { background: #334155; color: #cbd5e1; padding: 6px 9px; }

    .theme-monster .m-hud-card {
      background: #0f172a;
      border: 3px solid #22c55e;
      box-shadow: 5px 5px 0px #000;
      padding: 12px 14px;
      width: 250px;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .theme-monster .m-hud-card.hungry { border-color: #eab308; }
    .theme-monster .m-hud-card.starving {
      border-color: #ef4444;
      animation: m-shake 0.5s infinite alternate;
    }
    .theme-monster .m-hud-card.vip-protected {
      border-color: #f59e0b;
      background: linear-gradient(180deg, #1f1708 0%, #0f172a 48%);
      box-shadow: 5px 5px 0px #000, 0 0 14px rgba(245, 158, 11, 0.35);
      animation: none;
    }

    @keyframes m-shake {
      0% { transform: translate(0, 0); }
      50% { transform: translate(-2px, 1px); }
      100% { transform: translate(2px, -1px); }
    }

    .theme-monster .m-monster-avatar {
      animation: m-bob 1s infinite alternate ease-in-out;
    }

    @keyframes m-bob {
      0% { transform: translateY(0); }
      100% { transform: translateY(-3px); }
    }

    /* Minimized Monster Badge */
    .theme-monster .m-min-badge {
      display: none;
      background: #0f172a;
      border: 3px solid #22c55e;
      box-shadow: 3px 3px 0px #000;
      width: 44px;
      height: 44px;
      cursor: pointer;
      align-items: center;
      justify-content: center;
      position: relative;
      transition: transform 0.15s ease;
    }

    .theme-monster .m-min-badge.vip-protected {
      border-color: #f59e0b !important;
      background: #1f1708;
      box-shadow: 3px 3px 0px #000, 0 0 10px rgba(245, 158, 11, 0.45);
    }

    .theme-monster .m-btn-vip-locked {
      background: rgba(245, 158, 11, 0.16);
      color: #fbbf24;
      border-color: #f59e0b;
      cursor: not-allowed;
      box-shadow: none;
    }

    .theme-monster .m-btn-vip-locked:active {
      transform: none;
      box-shadow: none;
    }

    .theme-monster .m-vip-lock-note {
      font-size: 9px;
      color: #fcd34d;
      opacity: 0.85;
      text-align: center;
      line-height: 1.3;
    }

    .theme-monster .m-min-badge:hover {
      transform: scale(1.1);
    }

    .m-min-count-badge {
      position: absolute;
      top: -6px;
      right: -6px;
      background: #ef4444;
      color: #fff;
      font-size: 9px;
      font-weight: 900;
      padding: 1px 4px;
      border-radius: 999px;
      border: 1px solid #000;
      min-width: 16px;
      text-align: center;
    }

    /* ══════════════════════════════════════════════════
       THEME: MINIMAL MODE (Modern Glassmorphism)
       ══════════════════════════════════════════════════ */
    .theme-minimal {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .theme-minimal .min-toast {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483647;
      background: rgba(15, 23, 42, 0.88);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 14px;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.4);
      padding: 10px 16px;
      display: flex;
      align-items: center;
      gap: 14px;
      color: #f8fafc;
      animation: min-toast-in 0.25s ease-out;
    }

    @keyframes min-toast-in {
      from { transform: translate(-50%, -30px); opacity: 0; }
      to { transform: translate(-50%, 0); opacity: 1; }
    }

    .theme-minimal .min-toast-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .theme-minimal .min-toast-title {
      font-size: 13px;
      font-weight: 600;
      color: #f8fafc;
    }

    .theme-minimal .min-toast-sub {
      font-size: 11px;
      color: #94a3b8;
    }

    .theme-minimal .min-btn {
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.15s ease;
      border: none;
    }

    .theme-minimal .min-btn-protect {
      background: #38bdf8;
      color: #0f172a;
    }

    .theme-minimal .min-btn-protect:hover {
      background: #7dd3fc;
    }

    .theme-minimal .min-btn-ignore {
      background: rgba(255, 255, 255, 0.08);
      color: #cbd5e1;
    }

    .theme-minimal .min-btn-ignore:hover {
      background: rgba(255, 255, 255, 0.15);
      color: #fff;
    }

    .theme-minimal .min-btn-dismiss {
      background: transparent;
      color: #64748b;
      font-size: 14px;
      padding: 4px 6px;
    }

    .theme-minimal .min-btn-dismiss:hover {
      color: #cbd5e1;
    }

    .theme-minimal .min-btn-icon {
      background: transparent;
      border: none;
      color: #64748b;
      cursor: pointer;
      font-size: 13px;
      font-weight: 700;
      padding: 2px 4px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .theme-minimal .min-btn-icon:hover {
      color: #cbd5e1;
      background: rgba(255, 255, 255, 0.08);
    }

    /* Minimal Expanded Card */
    .theme-minimal .min-card {
      background: rgba(15, 23, 42, 0.92);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 14px;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.4);
      padding: 12px 14px;
      width: 230px;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .theme-minimal .min-card.vip-protected {
      border: 1px solid rgba(245, 158, 11, 0.78);
      background: linear-gradient(160deg, rgba(42, 29, 7, 0.94) 0%, rgba(15, 23, 42, 0.94) 65%);
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45), 0 0 18px rgba(245, 158, 11, 0.24);
    }

    /* Minimal Corner Pill */
    .theme-minimal .min-pill {
      background: rgba(15, 23, 42, 0.88);
      backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 999px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
      padding: 6px 14px;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #f8fafc;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .theme-minimal .min-pill:hover {
      border-color: rgba(56, 189, 248, 0.5);
      transform: translateY(-2px);
    }

    .theme-minimal .min-pill.vip-protected {
      border: 1px solid rgba(245, 158, 11, 0.78);
      background: rgba(34, 24, 8, 0.92);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), 0 0 12px rgba(245, 158, 11, 0.24);
    }

    .theme-minimal .min-pill.vip-protected:hover {
      border-color: #fbbf24;
    }

    .theme-minimal .min-tab-count {
      color: #94a3b8;
      font-weight: 500;
    }

    .theme-minimal .min-tab-count.over-limit {
      color: #ef4444;
      font-weight: 700;
    }

    .theme-minimal .min-status-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
    }

    .theme-minimal .badge-protected {
      background: rgba(245, 158, 11, 0.18);
      color: #fbbf24;
      border: 1px solid rgba(251, 191, 36, 0.45);
    }

    .theme-minimal .min-btn-vip-locked {
      background: rgba(245, 158, 11, 0.16);
      color: #fbbf24;
      border: 1px solid rgba(251, 191, 36, 0.45);
      cursor: not-allowed;
    }

    .theme-minimal .min-vip-lock-note {
      font-size: 10px;
      color: rgba(253, 224, 71, 0.85);
      text-align: center;
      line-height: 1.3;
    }

    .theme-minimal .badge-decay {
      background: rgba(234, 179, 8, 0.15);
      color: #facc15;
      border: 1px solid rgba(250, 204, 21, 0.3);
    }

    .theme-minimal .badge-danger {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(248, 113, 113, 0.3);
    }
  `;
  shadow.appendChild(styleEl);

  const contentContainer = document.createElement("div");
  shadow.appendChild(contentContainer);

  // ── Drag & Reposition Helper ───────────────────────────────────────────

  function makeDraggable(handleEl, targetEl, onClick) {
    if (!handleEl || !targetEl) return;

    handleEl.style.cursor = "grab";
    handleEl.style.userSelect = "none";

    handleEl.addEventListener("mousedown", (e) => {
      // Only drag on left click (button 0)
      if (e.button !== 0) return;
      if (e.target.closest("button") || e.target.tagName === "BUTTON") return;
      e.preventDefault();

      const rect = targetEl.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const initialLeft = rect.left;
      const initialTop = rect.top;

      let isDragging = false;

      // Prevent text selection across the webpage during drag
      document.body.style.userSelect = "none";
      document.documentElement.style.cursor = "grabbing";
      handleEl.style.cursor = "grabbing";

      function onMouseMove(moveEvent) {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;

        if (!isDragging && Math.hypot(dx, dy) >= 5) {
          isDragging = true;
        }

        if (isDragging) {
          const margin = 12;
          const width = targetEl.offsetWidth || 50;
          const height = targetEl.offsetHeight || 50;
          const maxLeft = Math.max(margin, window.innerWidth - width - margin);
          const maxTop = Math.max(margin, window.innerHeight - height - margin);

          const newLeft = Math.max(margin, Math.min(maxLeft, initialLeft + dx));
          const newTop = Math.max(margin, Math.min(maxTop, initialTop + dy));

          targetEl.style.left = `${newLeft}px`;
          targetEl.style.top = `${newTop}px`;
          targetEl.style.right = "auto";
          targetEl.style.bottom = "auto";
        }
      }

      function onMouseUp(upEvent) {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);

        document.body.style.userSelect = "";
        document.documentElement.style.cursor = "";
        handleEl.style.cursor = "grab";

        if (isDragging) {
          const finalRect = targetEl.getBoundingClientRect();
          const margin = 12;
          const width = targetEl.offsetWidth || 50;
          const height = targetEl.offsetHeight || 50;
          const maxLeft = Math.max(margin, window.innerWidth - width - margin);
          const maxTop = Math.max(margin, window.innerHeight - height - margin);
          const clampedX = Math.max(margin, Math.min(maxLeft, finalRect.left));
          const clampedY = Math.max(margin, Math.min(maxTop, finalRect.top));

          const pos = { x: Math.round(clampedX), y: Math.round(clampedY) };
          savedPosition = pos;
          safeStorageSet({ hudPosition: pos });
        } else {
          // Pointer movement was < 5px: trigger click callback!
          if (typeof onClick === "function") {
            onClick(upEvent);
          }
        }
      }

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    });
  }

  function applyPosition(pos) {
    const root = shadow.getElementById("tbr-hud-root");
    if (!root) return;

    if (pos && typeof pos.x === "number" && typeof pos.y === "number") {
      const margin = 12;
      const width = root.offsetWidth || 50;
      const height = root.offsetHeight || 50;
      const maxLeft = Math.max(margin, window.innerWidth - width - margin);
      const maxTop = Math.max(margin, window.innerHeight - height - margin);
      const clampedX = Math.max(margin, Math.min(maxLeft, pos.x));
      const clampedY = Math.max(margin, Math.min(maxTop, pos.y));

      root.style.left = `${clampedX}px`;
      root.style.top = `${clampedY}px`;
      root.style.right = "auto";
      root.style.bottom = "auto";
    } else {
      // Default to bottom-right corner if null / not yet moved
      root.style.left = "auto";
      root.style.top = "auto";
      root.style.right = "20px";
      root.style.bottom = "20px";
    }
  }

  function applyMinimizedState() {
    const mHudCard = shadow.getElementById("m-hud-card");
    const mMinBadge = shadow.getElementById("m-min-badge");
    const minHudCard = shadow.getElementById("min-hud-card");
    const minPill = shadow.getElementById("min-pill");

    if (mHudCard && mMinBadge) {
      if (isMinimized) {
        mHudCard.style.display = "none";
        mMinBadge.style.display = "flex";
      } else {
        mHudCard.style.display = "flex";
        mMinBadge.style.display = "none";
      }
    }

    if (minHudCard && minPill) {
      if (isMinimized) {
        minHudCard.style.display = "none";
        minPill.style.display = "flex";
      } else {
        minHudCard.style.display = "flex";
        minPill.style.display = "none";
      }
    }

    setTimeout(() => {
      if (savedPosition) applyPosition(savedPosition);
    }, 20);
  }

  function setMinimized(minimized) {
    isMinimized = minimized;
    safeStorageSet({ hudMinimized: isMinimized });
    applyMinimizedState();
  }

  // ── Render Templates According to Theme ────────────────────────────────

  function renderTheme(theme) {
    if (theme === "zen") {
      contentContainer.innerHTML = "";
      currentRenderedTheme = "zen";
      host.style.display = "none";
      return;
    }

    host.style.display = "block";

    if (theme === "minimal") {
      contentContainer.innerHTML = `
        <div class="theme-minimal">
          <!-- Glassmorphism Top Prompt -->
          <div id="min-toast" class="min-toast" style="display: none;">
            <div class="min-toast-info">
              <span class="min-toast-title">Protect this tab?</span>
              <span class="min-toast-sub">Unprotected tabs auto-close after timeout if neglected.</span>
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <button id="min-btn-protect" class="min-btn min-btn-protect">🛡️ Keep Tab</button>
              <button id="min-btn-ignore" class="min-btn min-btn-ignore">Auto-Close Later</button>
              <button id="min-btn-close" class="min-btn min-btn-dismiss">✕</button>
            </div>
          </div>

          <!-- Glassmorphism Draggable HUD Root -->
          <div id="tbr-hud-root" class="tbr-hud-root theme-minimal">
            <!-- Expanded Card -->
            <div id="min-hud-card" class="min-card">
              <div class="tbr-drag-handle" style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="color: #64748b; font-size: 13px; letter-spacing: -2px;" title="Drag to reposition">⠿</span>
                  <span id="min-card-title" style="font-size: 11px; font-weight: 700; color: #38bdf8; text-transform: uppercase;">Tab Manager</span>
                </div>
                <button id="min-btn-card-min" class="min-btn-icon" title="Minimize HUD">—</button>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px;">
                <span id="min-card-tab-count" style="color: #94a3b8;">📑 0 / 20 Open</span>
                <span id="min-card-status" class="min-status-badge badge-decay">⏳ 100%</span>
              </div>

              <button id="min-btn-card-toggle" class="min-btn min-btn-protect" style="width: 100%; text-align: center; justify-content: center;">
                🛡️ Keep Tab Protected
              </button>
              <div id="min-vip-lock-note" class="min-vip-lock-note" style="display: none;">Protection managed in extension VIP settings</div>
            </div>

            <!-- Minimized Pill -->
            <div id="min-pill" class="min-pill tbr-drag-handle" title="Click to expand HUD (drag to reposition)">
              <span style="color: #64748b; font-size: 12px; letter-spacing: -2px;">⠿</span>
              <span id="min-tab-count" class="min-tab-count">📑 0 / 20</span>
              <span id="min-status-badge" class="min-status-badge badge-decay">⏳ 100%</span>
            </div>
          </div>
        </div>
      `;
      currentRenderedTheme = "minimal";
      bindMinimalEvents();
    } else {
      // Default: "monster" mode
      contentContainer.innerHTML = `
        <div class="theme-monster">
          <!-- Retro Top Banner -->
          <div id="m-banner" class="m-banner" style="display: none;">
            <div id="m-banner-monster" class="m-monster-avatar"></div>
            <div style="display: flex; flex-direction: column; gap: 2px;">
              <span style="font-size: 12px; font-weight: 900; color: #38bdf8;">👾 TAB BATTLE ROYALE</span>
              <span style="font-size: 11px; color: #94a3b8;">Choose fate before monster hungers:</span>
            </div>
            <div style="display: flex; gap: 6px; align-items: center;">
              <button id="m-btn-vip" class="m-btn m-btn-vip">🛡️ VIP (Shield)</button>
              <button id="m-btn-food" class="m-btn m-btn-food">🍖 Food</button>
              <button id="m-btn-close" class="m-btn m-btn-close">✕</button>
            </div>
          </div>

          <!-- Retro Draggable Corner HUD -->
          <div id="tbr-hud-root" class="tbr-hud-root theme-monster">
            <div id="m-hud-card" class="m-hud-card">
              <div class="tbr-drag-handle" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px dashed #334155; padding-bottom: 6px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="color: #64748b; font-size: 13px; letter-spacing: -2px;" title="Drag to reposition">⠿</span>
                  <div id="m-hud-icon" class="m-monster-avatar"></div>
                  <div>
                    <div style="font-size: 11px; font-weight: 900; color: #f8fafc;">Nibbler</div>
                    <div id="m-mood-badge" style="font-size: 10px; font-weight: 800; color: #22c55e;">● CONTENT</div>
                  </div>
                </div>
                <button id="m-btn-min" style="background: transparent; border: 1px solid #475569; color: #94a3b8; width: 22px; height: 22px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 13px;" title="Minimize HUD">—</button>
              </div>

              <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: 700;">
                <span style="color: #94a3b8;">Tabs Open:</span>
                <span id="m-count-display" style="color: #22c55e;">0 / 20 Max</span>
              </div>

              <div style="display: flex; flex-direction: column; gap: 4px;">
                <div style="display: flex; justify-content: space-between; font-size: 10px; font-weight: 800; color: #94a3b8;">
                  <span>Tab Health</span>
                  <span id="m-health-num">100%</span>
                </div>
                <div id="m-bar-bg" style="height: 12px; background: #1e293b; border: 2px solid #000; overflow: hidden;">
                  <div id="m-bar-fill" style="height: 100%; width: 100%; background: #22c55e; transition: width 0.3s ease;"></div>
                </div>
                <div id="m-vip-badge" style="display: none; background: linear-gradient(90deg, #f59e0b, #eab308); color: #1c1917; font-size: 10px; font-weight: 900; text-align: center; padding: 3px; border: 2px solid #000;">🔒🛡️ VIP PROTECTED</div>
              </div>

              <button id="m-btn-toggle-shield" class="m-btn" style="width: 100%; justify-content: center; background: #334155; color: #f8fafc;">
                🍖 EXPENDABLE (Click to Shield)
              </button>
              <div id="m-vip-lock-note" class="m-vip-lock-note" style="display: none;">Protection managed in extension VIP settings</div>
            </div>

            <!-- Minimized Pixel Monster Badge -->
            <div id="m-min-badge" class="m-min-badge tbr-drag-handle" title="Tab Battle Royale (Click to expand, drag to reposition)">
              <div id="m-min-icon"></div>
              <div id="m-min-count" class="m-min-count-badge">0</div>
            </div>
          </div>
        </div>
      `;
      currentRenderedTheme = "monster";
      bindMonsterEvents();
    }

    applyMinimizedState();
    if (savedPosition) applyPosition(savedPosition);
  }

  // ── Event Bindings ─────────────────────────────────────────────────────

  function bindMonsterEvents() {
    const btnVip = shadow.getElementById("m-btn-vip");
    const btnFood = shadow.getElementById("m-btn-food");
    const btnClose = shadow.getElementById("m-btn-close");
    const banner = shadow.getElementById("m-banner");
    const btnToggle = shadow.getElementById("m-btn-toggle-shield");
    const btnMin = shadow.getElementById("m-btn-min");
    const minBadge = shadow.getElementById("m-min-badge");
    const hudRoot = shadow.getElementById("tbr-hud-root");
    const hudCardHeader = shadow.querySelector("#m-hud-card .tbr-drag-handle");

    if (btnVip) {
      btnVip.onclick = () => {
        safeSendMessage({ type: "SET_TAB_VIP", payload: { isVip: true } }, () => {
          if (banner) banner.style.display = "none";
          if (cachedPayload && cachedPayload.tabInfo) {
            cachedPayload.tabInfo.isVip = true;
            cachedPayload.tabInfo.promptDismissed = true;
            updateUI(cachedPayload);
          }
        });
      };
    }

    if (btnFood) {
      btnFood.onclick = () => {
        safeSendMessage({ type: "DISMISS_PROMPT", payload: {} }, () => {
          if (banner) banner.style.display = "none";
          if (cachedPayload && cachedPayload.tabInfo) {
            cachedPayload.tabInfo.promptDismissed = true;
          }
        });
      };
    }

    if (btnClose) {
      btnClose.onclick = () => {
        safeSendMessage({ type: "DISMISS_PROMPT", payload: {} }, () => {
          if (banner) banner.style.display = "none";
        });
      };
    }

    if (btnToggle) {
      btnToggle.onclick = () => {
        const isCurrentlyVip = cachedPayload && cachedPayload.tabInfo ? !!cachedPayload.tabInfo.isVip : false;
        // VIP status cannot be toggled off from the floating widget; managed in extension VIP settings.
        if (isCurrentlyVip) return;
        safeSendMessage({ type: "SET_TAB_VIP", payload: { isVip: true } }, (res) => {
          if (res && res.tabInfo && cachedPayload) {
            cachedPayload.tabInfo = res.tabInfo;
            updateUI(cachedPayload);
          }
        });
      };
    }

    if (btnMin) {
      btnMin.onclick = (e) => {
        e.stopPropagation();
        setMinimized(true);
      };
    }

    if (minBadge) {
      makeDraggable(minBadge, hudRoot, () => {
        setMinimized(false);
      });
    }

    if (hudCardHeader) {
      makeDraggable(hudCardHeader, hudRoot, null);
    }
  }

  function bindMinimalEvents() {
    const btnProtect = shadow.getElementById("min-btn-protect");
    const btnIgnore = shadow.getElementById("min-btn-ignore");
    const btnClose = shadow.getElementById("min-btn-close");
    const toast = shadow.getElementById("min-toast");
    const pill = shadow.getElementById("min-pill");
    const btnCardMin = shadow.getElementById("min-btn-card-min");
    const btnCardToggle = shadow.getElementById("min-btn-card-toggle");
    const hudRoot = shadow.getElementById("tbr-hud-root");
    const cardHeader = shadow.querySelector("#min-hud-card .tbr-drag-handle");

    if (btnProtect) {
      btnProtect.onclick = () => {
        safeSendMessage({ type: "SET_TAB_VIP", payload: { isVip: true } }, () => {
          if (toast) toast.style.display = "none";
          if (cachedPayload && cachedPayload.tabInfo) {
            cachedPayload.tabInfo.isVip = true;
            cachedPayload.tabInfo.promptDismissed = true;
            updateUI(cachedPayload);
          }
        });
      };
    }

    if (btnIgnore) {
      btnIgnore.onclick = () => {
        safeSendMessage({ type: "DISMISS_PROMPT", payload: {} }, () => {
          if (toast) toast.style.display = "none";
          if (cachedPayload && cachedPayload.tabInfo) {
            cachedPayload.tabInfo.promptDismissed = true;
          }
        });
      };
    }

    if (btnClose) {
      btnClose.onclick = () => {
        safeSendMessage({ type: "DISMISS_PROMPT", payload: {} }, () => {
          if (toast) toast.style.display = "none";
        });
      };
    }

    if (btnCardMin) {
      btnCardMin.onclick = (e) => {
        e.stopPropagation();
        setMinimized(true);
      };
    }

    if (pill) {
      makeDraggable(pill, hudRoot, () => {
        setMinimized(false);
      });
    }

    if (btnCardToggle) {
      btnCardToggle.onclick = () => {
        const isCurrentlyVip = cachedPayload && cachedPayload.tabInfo ? !!cachedPayload.tabInfo.isVip : false;
        // VIP status cannot be toggled off from the floating widget; managed in extension VIP settings.
        if (isCurrentlyVip) return;
        safeSendMessage({ type: "SET_TAB_VIP", payload: { isVip: true } }, (res) => {
          if (res && res.tabInfo && cachedPayload) {
            cachedPayload.tabInfo = res.tabInfo;
            updateUI(cachedPayload);
          }
        });
      };
    }

    if (cardHeader) {
      makeDraggable(cardHeader, hudRoot);
    }
  }

  // ── Update UI with Payload ─────────────────────────────────────────────

  function updateUI(payload) {
    if (!payload) return;
    cachedPayload = payload;

    const theme = (payload.settings && payload.settings.theme) || "monster";

    if (currentRenderedTheme !== theme) {
      renderTheme(theme);
    }

    if (theme === "zen") return;

    const { tabInfo, tabCount, safeTabLimit, monster } = payload;
    const isVip = tabInfo ? !!tabInfo.isVip : false;
    const hp = tabInfo ? Math.max(0, Math.min(100, Math.round(tabInfo.health ?? 100))) : 100;
    const promptDismissed = tabInfo ? !!tabInfo.promptDismissed : false;
    const count = tabCount || 1;
    const limit = safeTabLimit || 20;
    const mood = monster ? monster.mood : "HAPPY";

    if (theme === "minimal") {
      // 1. Toast banner
      const toast = shadow.getElementById("min-toast");
      if (toast) {
        toast.style.display = (!promptDismissed && !isVip) ? "flex" : "none";
      }

      // 2. Corner Pill & Card
      const minHudCard = shadow.getElementById("min-hud-card");
      const minPill = shadow.getElementById("min-pill");
      const minCardTitle = shadow.getElementById("min-card-title");
      const pillCount = shadow.getElementById("min-tab-count");
      const pillBadge = shadow.getElementById("min-status-badge");
      const cardTabCount = shadow.getElementById("min-card-tab-count");
      const cardStatus = shadow.getElementById("min-card-status");
      const btnCardToggle = shadow.getElementById("min-btn-card-toggle");
      const minVipLockNote = shadow.getElementById("min-vip-lock-note");

      if (minHudCard) minHudCard.classList.toggle("vip-protected", isVip);
      if (minPill) minPill.classList.toggle("vip-protected", isVip);
      if (minCardTitle) {
        minCardTitle.textContent = isVip ? "🔒 VIP Tab" : "Tab Manager";
        minCardTitle.style.color = isVip ? "#fbbf24" : "#38bdf8";
      }

      if (pillCount) {
        pillCount.textContent = `📑 ${count} / ${limit}`;
        pillCount.className = count > limit ? "min-tab-count over-limit" : "min-tab-count";
      }

      if (cardTabCount) {
        cardTabCount.textContent = `📑 ${count} / ${limit} Open`;
      }

      const statusClass = isVip ? "min-status-badge badge-protected" : (hp > 50 ? "min-status-badge badge-decay" : "min-status-badge badge-danger");
      const pillStatusText = isVip ? "🔒 VIP Protected" : `⏳ ${hp}%`;
      const cardStatusText = isVip ? "🔒 VIP Protected" : `⏳ ${hp}%`;

      if (pillBadge) {
        pillBadge.className = statusClass;
        pillBadge.textContent = pillStatusText;
      }
      if (cardStatus) {
        cardStatus.className = statusClass;
        cardStatus.textContent = cardStatusText;
      }

      if (btnCardToggle) {
        if (isVip) {
          btnCardToggle.disabled = true;
          btnCardToggle.className = "min-btn min-btn-vip-locked";
          btnCardToggle.textContent = "🔒 VIP Protected";
          btnCardToggle.title = "VIP protection is locked on this page. Manage or unshield in the extension's VIP settings.";
        } else {
          btnCardToggle.disabled = false;
          btnCardToggle.className = "min-btn min-btn-protect";
          btnCardToggle.textContent = "🛡️ Keep Tab Protected";
          btnCardToggle.title = "Protect this tab from being auto-closed";
        }
      }
      if (minVipLockNote) {
        minVipLockNote.style.display = isVip ? "block" : "none";
      }
    } else {
      // Monster theme
      const banner = shadow.getElementById("m-banner");
      const bannerIcon = shadow.getElementById("m-banner-monster");
      const hudIcon = shadow.getElementById("m-hud-icon");
      const minIcon = shadow.getElementById("m-min-icon");
      const minCount = shadow.getElementById("m-min-count");
      const moodBadge = shadow.getElementById("m-mood-badge");
      const countDisplay = shadow.getElementById("m-count-display");
      const healthNum = shadow.getElementById("m-health-num");
      const barFill = shadow.getElementById("m-bar-fill");
      const barBg = shadow.getElementById("m-bar-bg");
      const vipBadge = shadow.getElementById("m-vip-badge");
      const btnToggle = shadow.getElementById("m-btn-toggle-shield");
      const vipLockNote = shadow.getElementById("m-vip-lock-note");
      const hudCard = shadow.getElementById("m-hud-card");
      const minBadge = shadow.getElementById("m-min-badge");

      const monsterSvg = MONSTER_ICONS[mood] || MONSTER_ICONS.HAPPY;
      if (bannerIcon) bannerIcon.innerHTML = monsterSvg;
      if (hudIcon) hudIcon.innerHTML = monsterSvg;
      if (minIcon) minIcon.innerHTML = monsterSvg;

      if (minCount) {
        minCount.textContent = count;
        minCount.style.background = isVip ? "#f59e0b" : (count > limit ? "#ef4444" : "#22c55e");
        minCount.style.color = isVip ? "#1c1917" : "#ffffff";
      }

      if (banner) {
        banner.style.display = (!promptDismissed && !isVip) ? "flex" : "none";
      }

      if (moodBadge) {
        if (mood === "STARVING") {
          moodBadge.textContent = "● STARVING 💀";
          moodBadge.style.color = "#ef4444";
          if (hudCard) hudCard.className = isVip ? "m-hud-card vip-protected" : "m-hud-card starving";
          if (minBadge) minBadge.style.borderColor = "#ef4444";
        } else if (mood === "HUNGRY") {
          moodBadge.textContent = "● HUNGRY 🍗";
          moodBadge.style.color = "#eab308";
          if (hudCard) hudCard.className = isVip ? "m-hud-card vip-protected" : "m-hud-card hungry";
          if (minBadge) minBadge.style.borderColor = "#eab308";
        } else {
          moodBadge.textContent = "● CONTENT 🟢";
          moodBadge.style.color = "#22c55e";
          if (hudCard) hudCard.className = isVip ? "m-hud-card vip-protected" : "m-hud-card";
          if (minBadge) minBadge.style.borderColor = "#22c55e";
        }
      }

      if (minBadge) {
        minBadge.classList.toggle("vip-protected", isVip);
      }

      if (countDisplay) {
        countDisplay.textContent = `${count} / ${limit} Max`;
        countDisplay.style.color = count > limit ? "#ef4444" : "#22c55e";
      }

      if (isVip) {
        if (barBg) barBg.style.display = "none";
        if (vipBadge) vipBadge.style.display = "block";
        if (healthNum) {
          healthNum.textContent = "LOCKED";
          healthNum.style.color = "#fbbf24";
        }
        if (btnToggle) {
          btnToggle.disabled = true;
          btnToggle.className = "m-btn m-btn-vip-locked";
          btnToggle.style.background = "";
          btnToggle.style.color = "";
          btnToggle.textContent = "🔒 VIP Protected";
          btnToggle.title = "VIP protection is locked on this page. Manage or unshield in the extension's VIP settings.";
        }
        if (vipLockNote) vipLockNote.style.display = "block";
      } else {
        if (barBg) barBg.style.display = "block";
        if (vipBadge) vipBadge.style.display = "none";
        if (healthNum) {
          healthNum.textContent = `${hp}%`;
          healthNum.style.color = hp > 50 ? "#22c55e" : (hp > 25 ? "#eab308" : "#ef4444");
        }
        if (barFill) {
          barFill.style.width = `${hp}%`;
          barFill.style.background = hp > 50 ? "#22c55e" : (hp > 25 ? "#eab308" : "#ef4444");
        }
        if (btnToggle) {
          btnToggle.disabled = false;
          btnToggle.className = "m-btn";
          btnToggle.style.background = "#334155";
          btnToggle.style.color = "#f8fafc";
          btnToggle.textContent = "🍖 EXPENDABLE (Click to Shield)";
          btnToggle.title = "Click to shield this tab as VIP";
        }
        if (vipLockNote) vipLockNote.style.display = "none";
      }
    }

    applyMinimizedState();
  }

  // ── Listeners for Real-Time State & Storage Changes ────────────────────

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "STATE_UPDATED") {
      updateUI(message.payload);
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local") {
      if (changes.hudMinimized !== undefined) {
        isMinimized = !!changes.hudMinimized.newValue;
        applyMinimizedState();
      }
      if (changes.hudPosition !== undefined) {
        savedPosition = changes.hudPosition.newValue;
        applyPosition(savedPosition);
      }
      if (changes.settings) {
        const newSettings = changes.settings.newValue || {};
        if (cachedPayload) {
          cachedPayload.settings = { ...(cachedPayload.settings || {}), ...newSettings };
          updateUI(cachedPayload);
        } else {
          safeSendMessage({ type: "GET_STATUS" }, (response) => {
            if (response && response.success) {
              updateUI(response);
            }
          });
        }
      }
    }
  });

  window.addEventListener("resize", () => {
    if (savedPosition) applyPosition(savedPosition);
  });

  // ── Mount Container and Request Initial State ──────────────────────────

  function mount() {
    if (document.body) {
      document.body.appendChild(host);
    } else {
      document.documentElement.appendChild(host);
    }

    // Load persisted minimization and position states
    safeStorageGet(["hudMinimized", "hudPosition"], (stored) => {
      if (stored.hudMinimized !== undefined) {
        isMinimized = !!stored.hudMinimized;
      }
      if (stored.hudPosition) {
        savedPosition = stored.hudPosition;
      }

      safeSendMessage({ type: "GET_STATUS" }, (response) => {
        if (response && response.success) {
          updateUI({
            tabInfo: response.currentTab,
            tabCount: response.tabCount,
            safeTabLimit: response.safeTabLimit,
            settings: response.settings,
            monster: response.monster
          });
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
