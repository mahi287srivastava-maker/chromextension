/**
 * Tab Battle Royale — Onboarding Setup Script
 * Handles first-run configuration for:
 * 1. Tab neglect expiration timer (1h, 2h, 6h, 24h)
 * 2. Safe tab limit (5, 8, 12, 15)
 * 3. UI Theme (Monster Mode, Minimal Mode, Zen Mode)
 */

document.addEventListener("DOMContentLoaded", async () => {
  let selectedTimeout = 60;   // 1 hour default
  let selectedLimit = 20;     // 20 tabs default
  let selectedTheme = "monster";

  const timeoutCards = document.querySelectorAll("#timeout-options .option-card");
  const limitCards = document.querySelectorAll("#limit-options .option-card");
  const themeCards = document.querySelectorAll("#theme-options .option-card");

  const setupForm = document.getElementById("setup-form");
  const successView = document.getElementById("success-view");
  const btnSaveStart = document.getElementById("btn-save-start");
  const btnDone = document.getElementById("btn-done");

  // Load existing settings if previously saved
  const data = await chrome.storage.local.get("settings");
  if (data.settings) {
    if (data.settings.timeoutMinutes) selectedTimeout = data.settings.timeoutMinutes;
    if (data.settings.safeTabLimit) selectedLimit = data.settings.safeTabLimit;
    if (data.settings.theme) selectedTheme = data.settings.theme;

    // Apply selection to cards
    selectCard(timeoutCards, selectedTimeout.toString());
    selectCard(limitCards, selectedLimit.toString());
    selectCard(themeCards, selectedTheme);
  }

  function setupGroupSelection(cards, onSelect) {
    cards.forEach(card => {
      card.addEventListener("click", () => {
        cards.forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        onSelect(card.getAttribute("data-val"));
      });
    });
  }

  function selectCard(cards, val) {
    cards.forEach(card => {
      if (card.getAttribute("data-val") === val) {
        cards.forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
      }
    });
  }

  setupGroupSelection(timeoutCards, (val) => {
    selectedTimeout = parseInt(val, 10);
  });

  setupGroupSelection(limitCards, (val) => {
    selectedLimit = parseInt(val, 10);
  });

  setupGroupSelection(themeCards, (val) => {
    selectedTheme = val;
  });

  btnSaveStart.addEventListener("click", async () => {
    const updatedSettings = {
      timeoutMinutes: selectedTimeout,
      safeTabLimit: selectedLimit,
      theme: selectedTheme,
      autoEat: true,
      onboardingComplete: true
    };

    // Save to storage
    const current = await chrome.storage.local.get("settings");
    const merged = { ...(current.settings || {}), ...updatedSettings };
    await chrome.storage.local.set({ settings: merged });

    // Notify background script
    chrome.runtime.sendMessage({
      type: "UPDATE_SETTINGS",
      payload: { settings: merged }
    }, () => {
      // Show confirmation screen
      setupForm.style.display = "none";
      successView.style.display = "block";
    });
  });

  btnDone.addEventListener("click", () => {
    chrome.tabs.getCurrent((tab) => {
      if (tab && tab.id) {
        chrome.tabs.remove(tab.id);
      } else {
        window.close();
      }
    });
  });
});
