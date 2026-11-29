/**
 * Tab Battle Royale — Popup Controller
 * Manages toolbar popup: VIP shielded tabs, graveyard restore list,
 * non-important tab searches history, real-time settings (theme, timeout, limit).
 */

const MONSTER_SVGS = {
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

document.addEventListener("DOMContentLoaded", () => {
  // Header Elements
  const monsterAvatar = document.getElementById("monster-avatar");
  const monsterMoodPill = document.getElementById("monster-mood-pill");
  const statTabCount = document.getElementById("stat-tab-count");
  const statSafeLimit = document.getElementById("stat-safe-limit");
  const statEatenCount = document.getElementById("stat-eaten-count");
  const btnDecreaseLimit = document.getElementById("btn-decrease-limit");
  const btnIncreaseLimit = document.getElementById("btn-increase-limit");

  // Nav Elements
  const tabBtnVip = document.getElementById("tab-btn-vip");
  const tabBtnGraveyard = document.getElementById("tab-btn-graveyard");
  const tabBtnSearches = document.getElementById("tab-btn-searches");
  const tabBtnSettings = document.getElementById("tab-btn-settings");
  const panelVip = document.getElementById("panel-vip");
  const panelGraveyard = document.getElementById("panel-graveyard");
  const panelSearches = document.getElementById("panel-searches");
  const panelSettings = document.getElementById("panel-settings");

  // VIP Elements
  const countVipEl = document.getElementById("count-vip");
  const vipListEl = document.getElementById("vip-list");
  const vipEmptyEl = document.getElementById("vip-empty");
  const btnShieldCurrent = document.getElementById("btn-shield-current");

  // Graveyard Elements
  const countGraveyardEl = document.getElementById("count-graveyard");
  const graveyardListEl = document.getElementById("graveyard-list");
  const graveyardEmptyEl = document.getElementById("graveyard-empty");
  const btnClearGraveyard = document.getElementById("btn-clear-graveyard");

  // Searches Elements
  const countSearchesEl = document.getElementById("count-searches");
  const searchHistoryListEl = document.getElementById("search-history-list");
  const searchesEmptyEl = document.getElementById("searches-empty");
  const btnClearSearches = document.getElementById("btn-clear-searches");
  const inputSearchFilter = document.getElementById("input-search-filter");

  // Settings Elements
  const themePills = document.querySelectorAll("#theme-pills .pill-btn");
  const timeoutPills = document.querySelectorAll("#timeout-pills .pill-btn");
  const limitPills = document.querySelectorAll("#limit-pills .pill-btn");
  const btnOpenSetupWizard = document.getElementById("btn-open-setup-wizard") || document.getElementById("btn-open-onboarding");
  const btnResetHudPos = document.getElementById("btn-reset-hud-pos");
  const btnManualDevour = document.getElementById("btn-manual-devour");

  let currentSettings = { safeTabLimit: 20, timeoutMinutes: 60, theme: "monster", autoEat: true };
  let cachedSearchHistory = [];

  // ── Tab Navigation ───────────────────────────────────────────────────────

  function switchTab(activeBtn, activePanel) {
    [tabBtnVip, tabBtnGraveyard, tabBtnSearches, tabBtnSettings].forEach(b => b && b.classList.remove("active"));
    [panelVip, panelGraveyard, panelSearches, panelSettings].forEach(p => p && p.classList.remove("active"));
    if (activeBtn) activeBtn.classList.add("active");
    if (activePanel) activePanel.classList.add("active");
  }

  tabBtnVip.addEventListener("click", () => switchTab(tabBtnVip, panelVip));
  tabBtnGraveyard.addEventListener("click", () => switchTab(tabBtnGraveyard, panelGraveyard));
  if (tabBtnSearches) tabBtnSearches.addEventListener("click", () => switchTab(tabBtnSearches, panelSearches));
  tabBtnSettings.addEventListener("click", () => switchTab(tabBtnSettings, panelSettings));

  // ── Format Relative Time ─────────────────────────────────────────────────

  function formatTimeAgo(timestamp) {
    if (!timestamp) return "A while ago";
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  function escapeHtml(str) {
    if (!str) return "";
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // ── Render Searches List ─────────────────────────────────────────────────

  function renderSearchesList(searches) {
    if (!searchHistoryListEl) return;
    const filter = (inputSearchFilter ? inputSearchFilter.value.trim().toLowerCase() : "");
    const filtered = searches.filter(s => {
      if (!filter) return true;
      return (s.query && s.query.toLowerCase().includes(filter)) ||
             (s.engine && s.engine.toLowerCase().includes(filter));
    });

    searchHistoryListEl.innerHTML = "";

    if (filtered.length === 0) {
      if (searchesEmptyEl) searchesEmptyEl.style.display = "flex";
    } else {
      if (searchesEmptyEl) searchesEmptyEl.style.display = "none";
      filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        const engine = item.engine || "Web";
        const engineClass = `engine-${engine.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
        const timeAgo = formatTimeAgo(item.timestamp);

        card.innerHTML = `
          <div class="item-left" title="Click to open search">
            <span class="engine-badge ${escapeHtml(engineClass)}">${escapeHtml(engine)}</span>
            <div class="tab-info-text">
              <span class="tab-title">"${escapeHtml(item.query)}"</span>
              <span class="tab-subtitle">${escapeHtml(timeAgo)}</span>
            </div>
          </div>
          <div style="display: flex; gap: 4px; align-items: center;">
            <button class="btn-action btn-restore btn-re-search">Search</button>
            <button class="btn-action btn-del-search" title="Remove" style="background: transparent; color: #64748b; border: none; padding: 2px 5px; font-size: 13px; cursor: pointer;">✕</button>
          </div>
        `;

        card.querySelector(".item-left").addEventListener("click", () => {
          chrome.tabs.create({ url: item.url });
        });

        card.querySelector(".btn-re-search").addEventListener("click", (e) => {
          e.stopPropagation();
          chrome.tabs.create({ url: item.url });
        });

        card.querySelector(".btn-del-search").addEventListener("click", (e) => {
          e.stopPropagation();
          chrome.runtime.sendMessage({
            type: "DELETE_SEARCH_ENTRY",
            payload: { searchId: item.id }
          }, () => refreshData());
        });

        searchHistoryListEl.appendChild(card);
      });
    }
  }

  // ── Render UI From State ─────────────────────────────────────────────────

  function renderState(data) {
    if (!data) return;
    const { allTabs, graveyard, searchHistory, settings, monster, tabCount } = data;
    if (settings) currentSettings = settings;
    cachedSearchHistory = searchHistory || [];

    const theme = currentSettings.theme || "monster";

    // 1. Header Rendering
    if (theme === "minimal") {
      monsterAvatar.innerHTML = `<span style="font-size: 24px;">🪟</span>`;
      monsterAvatar.style.borderColor = "#38bdf8";
      monsterMoodPill.className = "mood-pill mood-minimal";
      monsterMoodPill.textContent = "MINIMAL";
    } else if (theme === "zen") {
      monsterAvatar.innerHTML = `<span style="font-size: 24px;">🧘</span>`;
      monsterAvatar.style.borderColor = "#818cf8";
      monsterMoodPill.className = "mood-pill mood-zen";
      monsterMoodPill.textContent = "ZEN MODE";
    } else {
      const mood = monster ? monster.mood : "HAPPY";
      monsterAvatar.innerHTML = MONSTER_SVGS[mood] || MONSTER_SVGS.HAPPY;

      monsterMoodPill.className = "mood-pill";
      if (mood === "STARVING") {
        monsterMoodPill.textContent = "STARVING 💀";
        monsterMoodPill.classList.add("mood-starving");
        monsterAvatar.style.borderColor = "#ef4444";
      } else if (mood === "HUNGRY") {
        monsterMoodPill.textContent = "HUNGRY 🍗";
        monsterMoodPill.classList.add("mood-hungry");
        monsterAvatar.style.borderColor = "#eab308";
      } else {
        monsterMoodPill.textContent = "CONTENT 🟢";
        monsterMoodPill.classList.add("mood-happy");
        monsterAvatar.style.borderColor = "#22c55e";
      }
    }

    statTabCount.textContent = tabCount || (allTabs ? allTabs.length : 0);
    statSafeLimit.textContent = currentSettings.safeTabLimit;
    statEatenCount.textContent = monster ? monster.totalEaten : 0;

    // 2. Settings Pills Selection
    themePills.forEach(p => {
      p.classList.toggle("active", p.getAttribute("data-theme") === theme);
    });

    timeoutPills.forEach(p => {
      const val = parseInt(p.getAttribute("data-min"), 10);
      p.classList.toggle("active", val === (currentSettings.timeoutMinutes || 60));
    });

    limitPills.forEach(p => {
      const val = parseInt(p.getAttribute("data-limit"), 10);
      p.classList.toggle("active", val === currentSettings.safeTabLimit);
    });

    // 3. VIP Tabs
    const vipTabs = (allTabs || []).filter(t => t.isVip);
    countVipEl.textContent = vipTabs.length;
    vipListEl.innerHTML = "";

    if (vipTabs.length === 0) {
      vipEmptyEl.style.display = "flex";
    } else {
      vipEmptyEl.style.display = "none";
      vipTabs.forEach(tab => {
        const card = document.createElement("div");
        card.className = "item-card";

        const iconSrc = tab.favIconUrl || "assets/icon16.png";
        const title = tab.title || "Untitled Tab";
        let domain = "";
        try {
          if (tab.url) domain = new URL(tab.url).hostname;
        } catch (e) {}

        card.innerHTML = `
          <div class="item-left" title="Click to jump to tab">
            <img class="tab-icon" src="${escapeHtml(iconSrc)}" onerror="this.src='assets/icon16.png'" />
            <div class="tab-info-text">
              <span class="tab-title">${escapeHtml(title)}</span>
              <span class="tab-subtitle">${escapeHtml(domain || tab.url || "")}</span>
            </div>
          </div>
          <button class="btn-action btn-unshield" data-tab-id="${tab.tabId}">Unshield</button>
        `;

        card.querySelector(".item-left").addEventListener("click", () => {
          chrome.tabs.update(tab.tabId, { active: true });
        });

        card.querySelector(".btn-unshield").addEventListener("click", (e) => {
          e.stopPropagation();
          chrome.runtime.sendMessage({
            type: "SET_TAB_VIP",
            payload: { tabId: tab.tabId, isVip: false }
          }, () => refreshData());
        });

        vipListEl.appendChild(card);
      });
    }

    // 4. Graveyard
    const graves = graveyard || [];
    countGraveyardEl.textContent = graves.length;
    graveyardListEl.innerHTML = "";

    if (graves.length === 0) {
      graveyardEmptyEl.style.display = "flex";
    } else {
      graveyardEmptyEl.style.display = "none";
      graves.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        const iconSrc = item.favIconUrl || "assets/icon16.png";
        const title = item.title || "Untitled Tab";
        const timeAgo = formatTimeAgo(item.eatenAt);

        card.innerHTML = `
          <div class="item-left">
            <img class="tab-icon" src="${escapeHtml(iconSrc)}" onerror="this.src='assets/icon16.png'" />
            <div class="tab-info-text">
              <span class="tab-title">${escapeHtml(title)}</span>
              <span class="tab-subtitle">${escapeHtml(timeAgo)} • Devoured</span>
            </div>
          </div>
          <button class="btn-action btn-restore" data-grave-id="${item.id}">⚡ Restore</button>
        `;

        card.querySelector(".btn-restore").addEventListener("click", () => {
          chrome.runtime.sendMessage({
            type: "RESTORE_TAB",
            payload: { graveyardId: item.id }
          }, () => refreshData());
        });

        graveyardListEl.appendChild(card);
      });
    }

    // 5. Non-Important Searches History
    if (countSearchesEl) countSearchesEl.textContent = cachedSearchHistory.length;
    renderSearchesList(cachedSearchHistory);
  }

  // ── Data Fetching ────────────────────────────────────────────────────────

  function refreshData() {
    chrome.runtime.sendMessage({ type: "GET_STATUS" }, (response) => {
      if (response && response.success) {
        renderState(response);
      }
    });
  }

  // ── Actions ──────────────────────────────────────────────────────────────

  // Shield current active tab
  btnShieldCurrent.addEventListener("click", async () => {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab) {
      chrome.runtime.sendMessage({
        type: "SET_TAB_VIP",
        payload: { tabId: activeTab.id, isVip: true }
      }, () => refreshData());
    }
  });

  // Limit - and + buttons
  btnDecreaseLimit.addEventListener("click", () => {
    const newLimit = Math.max(1, currentSettings.safeTabLimit - 1);
    chrome.runtime.sendMessage({
      type: "UPDATE_SETTINGS",
      payload: { settings: { safeTabLimit: newLimit } }
    }, () => refreshData());
  });

  btnIncreaseLimit.addEventListener("click", () => {
    const newLimit = currentSettings.safeTabLimit + 1;
    chrome.runtime.sendMessage({
      type: "UPDATE_SETTINGS",
      payload: { settings: { safeTabLimit: newLimit } }
    }, () => refreshData());
  });

  // Theme pills
  themePills.forEach(p => {
    p.addEventListener("click", () => {
      const theme = p.getAttribute("data-theme");
      chrome.runtime.sendMessage({
        type: "UPDATE_SETTINGS",
        payload: { settings: { theme } }
      }, () => refreshData());
    });
  });

  // Timeout pills
  timeoutPills.forEach(p => {
    p.addEventListener("click", () => {
      const min = parseInt(p.getAttribute("data-min"), 10);
      chrome.runtime.sendMessage({
        type: "UPDATE_SETTINGS",
        payload: { settings: { timeoutMinutes: min } }
      }, () => refreshData());
    });
  });

  // Limit pills
  limitPills.forEach(p => {
    p.addEventListener("click", () => {
      const limit = parseInt(p.getAttribute("data-limit"), 10);
      chrome.runtime.sendMessage({
        type: "UPDATE_SETTINGS",
        payload: { settings: { safeTabLimit: limit } }
      }, () => refreshData());
    });
  });

  // Open Setup Wizard
  if (btnOpenSetupWizard) {
    btnOpenSetupWizard.addEventListener("click", () => {
      chrome.tabs.create({ url: "onboarding.html" });
    });
  }

  // Reset HUD Position to default corner
  if (btnResetHudPos) {
    btnResetHudPos.addEventListener("click", () => {
      chrome.storage.local.set({ hudPosition: null }, () => {
        alert("HUD position reset to the bottom-right corner across all tabs!");
      });
    });
  }

  // Clear Graveyard
  btnClearGraveyard.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "CLEAR_GRAVEYARD" }, () => refreshData());
  });

  // Clear Searches History
  if (btnClearSearches) {
    btnClearSearches.addEventListener("click", () => {
      chrome.runtime.sendMessage({ type: "CLEAR_SEARCH_HISTORY" }, () => refreshData());
    });
  }

  // Filter Searches
  if (inputSearchFilter) {
    inputSearchFilter.addEventListener("input", () => {
      renderSearchesList(cachedSearchHistory);
    });
  }

  // Manual Devour
  btnManualDevour.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "DEVOUR_NOW" }, (res) => {
      if (res && res.devoured) {
        alert(`Devoured: "${res.devoured}"! It has been moved to the Graveyard.`);
      } else if (res && res.message) {
        alert(res.message);
      }
      refreshData();
    });
  });

  // Real-time broadcast listener
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "STATE_UPDATED") {
      refreshData();
    }
  });

  refreshData();
});
