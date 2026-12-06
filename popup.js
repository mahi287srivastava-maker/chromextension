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
  const closedShieldedSection = document.getElementById("closed-shielded-section");
  const closedShieldedListEl = document.getElementById("closed-shielded-list");
  const countClosedShieldedEl = document.getElementById("count-closed-shielded");
  const btnClearClosedShielded = document.getElementById("btn-clear-closed-shielded");
  const devouredSection = document.getElementById("devoured-section");
  const devouredSubEmpty = document.getElementById("devoured-sub-empty");

  // Last Chrome Session Recovery Banner Elements
  const sessionRecoveryBanner = document.getElementById("session-recovery-banner");
  const sessionRecoveryCount = document.getElementById("session-recovery-count");
  const sessionRecoveryList = document.getElementById("session-recovery-list");
  const btnRestoreAllSession = document.getElementById("btn-restore-all-session");
  const btnDismissSession = document.getElementById("btn-dismiss-session");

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

  const VIP_GRAVEYARD_RETENTION_MS = 86400000; // 24 hours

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

  function formatRemaining24h(closedAt) {
    if (typeof closedAt !== "number") return "<1h left";
    const remainingMs = Math.max(0, VIP_GRAVEYARD_RETENTION_MS - (Date.now() - closedAt));
    const remainingMinutes = Math.floor(remainingMs / 60000);
    if (remainingMinutes <= 60) {
      return "<1h left";
    }
    const hours = Math.floor(remainingMinutes / 60);
    return `${hours}h left`;
  }

  function createIconImg(iconSrc) {
    const img = document.createElement("img");
    img.className = "tab-icon";
    img.src = iconSrc || "assets/icon16.png";
    img.addEventListener("error", () => {
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = "1";
        img.src = "assets/icon16.png";
      }
    });
    return img;
  }

  function createTabItemRow({
    containerClass = "item-card",
    iconSrc,
    title,
    subtitle,
    badgeText = "",
    leftTitle = "",
    onLeftClick = null,
    buttonText,
    buttonClass = "btn-action btn-restore",
    onButtonClick
  }) {
    const card = document.createElement("div");
    card.className = containerClass;

    const left = document.createElement("div");
    left.className = "item-left";
    if (leftTitle) left.title = leftTitle;
    if (typeof onLeftClick === "function") {
      left.addEventListener("click", onLeftClick);
    }

    left.appendChild(createIconImg(iconSrc));

    const info = document.createElement("div");
    info.className = "tab-info-text";

    const titleEl = document.createElement("span");
    titleEl.className = "tab-title";
    if (badgeText) {
      const badge = document.createElement("span");
      badge.className = "vip-shield-badge";
      badge.textContent = badgeText;
      titleEl.appendChild(badge);
    }
    titleEl.appendChild(document.createTextNode(title || "Untitled Tab"));

    const subEl = document.createElement("span");
    subEl.className = "tab-subtitle";
    subEl.textContent = subtitle || "";

    info.appendChild(titleEl);
    info.appendChild(subEl);
    left.appendChild(info);

    const actionBtn = document.createElement("button");
    actionBtn.className = buttonClass;
    actionBtn.textContent = buttonText;
    actionBtn.addEventListener("click", onButtonClick);

    card.appendChild(left);
    card.appendChild(actionBtn);
    return card;
  }

  function safeSendMessage(message, callback) {
    try {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          return;
        }
        if (typeof callback === "function") {
          callback(response);
        }
      });
    } catch (e) {}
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

    searchHistoryListEl.replaceChildren();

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

        const left = document.createElement("div");
        left.className = "item-left";
        left.title = "Click to open search";
        left.addEventListener("click", () => {
          chrome.tabs.create({ url: item.url });
        });

        const badge = document.createElement("span");
        badge.className = `engine-badge ${engineClass}`;
        badge.textContent = engine;

        const info = document.createElement("div");
        info.className = "tab-info-text";

        const titleEl = document.createElement("span");
        titleEl.className = "tab-title";
        titleEl.textContent = `"${item.query || ""}"`;

        const subEl = document.createElement("span");
        subEl.className = "tab-subtitle";
        subEl.textContent = timeAgo;

        info.appendChild(titleEl);
        info.appendChild(subEl);
        left.appendChild(badge);
        left.appendChild(info);

        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.gap = "4px";
        actions.style.alignItems = "center";

        const searchBtn = document.createElement("button");
        searchBtn.className = "btn-action btn-restore btn-re-search";
        searchBtn.textContent = "Search";
        searchBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          chrome.tabs.create({ url: item.url });
        });

        const delBtn = document.createElement("button");
        delBtn.className = "btn-action btn-del-search";
        delBtn.title = "Remove";
        delBtn.textContent = "✕";
        delBtn.style.background = "transparent";
        delBtn.style.color = "#64748b";
        delBtn.style.border = "none";
        delBtn.style.padding = "2px 5px";
        delBtn.style.fontSize = "13px";
        delBtn.style.cursor = "pointer";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          safeSendMessage({
            type: "DELETE_SEARCH_ENTRY",
            payload: { searchId: item.id }
          }, () => refreshData());
        });

        actions.appendChild(searchBtn);
        actions.appendChild(delBtn);

        card.appendChild(left);
        card.appendChild(actions);
        searchHistoryListEl.appendChild(card);
      });
    }
  }

  // ── Render UI From State ─────────────────────────────────────────────────

  function renderState(data) {
    if (!data) return;
    const {
      allTabs,
      graveyard,
      vipGraveyardTabs,
      closedShieldedTabs,
      lastClosedChromeShieldedTabs,
      searchHistory,
      settings,
      monster,
      tabCount
    } = data;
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
    vipListEl.replaceChildren();

    if (vipTabs.length === 0) {
      vipEmptyEl.style.display = "flex";
    } else {
      vipEmptyEl.style.display = "none";
      vipTabs.forEach(tab => {
        let domain = "";
        try {
          if (tab.url) domain = new URL(tab.url).hostname;
        } catch (e) {}

        const card = createTabItemRow({
          iconSrc: tab.favIconUrl,
          title: tab.title || "Untitled Tab",
          subtitle: domain || tab.url || "",
          leftTitle: "Click to jump to tab",
          onLeftClick: () => chrome.tabs.update(tab.tabId, { active: true }),
          buttonText: "Unshield",
          buttonClass: "btn-action btn-unshield",
          onButtonClick: (e) => {
            e.stopPropagation();
            safeSendMessage({
              type: "SET_TAB_VIP",
              payload: { tabId: tab.tabId, isVip: false }
            }, () => refreshData());
          }
        });
        vipListEl.appendChild(card);
      });
    }

    // 3.5 Last Chrome Session's Shielded Tabs Recovery Banner
    const lastClosedVip = lastClosedChromeShieldedTabs || [];
    if (sessionRecoveryBanner && sessionRecoveryList) {
      if (lastClosedVip.length === 0) {
        sessionRecoveryBanner.style.display = "none";
        sessionRecoveryList.replaceChildren();
      } else {
        sessionRecoveryBanner.style.display = "flex";
        if (sessionRecoveryCount) sessionRecoveryCount.textContent = lastClosedVip.length;
        sessionRecoveryList.replaceChildren();

        lastClosedVip.forEach(item => {
          let domain = "";
          try {
            if (item.url) domain = new URL(item.url).hostname;
          } catch (e) {}

          const row = createTabItemRow({
            containerClass: "session-recovery-row",
            iconSrc: item.favIconUrl,
            title: item.title || "Untitled Tab",
            subtitle: domain || item.url || "",
            leftTitle: item.url || item.title || "",
            buttonText: "Restore",
            buttonClass: "btn-action btn-restore btn-restore-session-tab",
            onButtonClick: () => {
              safeSendMessage({
                type: "RESTORE_LAST_CHROME_SHIELDED_TAB",
                payload: { id: item.id }
              }, () => refreshData());
            }
          });
          sessionRecoveryList.appendChild(row);
        });
      }
    }

    // 4. Graveyard ("Previously Marked VIP Tabs" + Devoured Tabs)
    const now = Date.now();
    const rawVipGraveyard = vipGraveyardTabs || closedShieldedTabs || [];
    const vipReserved = rawVipGraveyard.filter(
      item => item && typeof item.closedAt === "number" && (now - item.closedAt) < VIP_GRAVEYARD_RETENTION_MS
    );
    const graves = graveyard || [];
    countGraveyardEl.textContent = graves.length + vipReserved.length;

    if (closedShieldedListEl) closedShieldedListEl.replaceChildren();
    graveyardListEl.replaceChildren();

    const hasAnyGraveyard = vipReserved.length > 0 || graves.length > 0;
    if (!hasAnyGraveyard) {
      graveyardEmptyEl.style.display = "flex";
      if (closedShieldedSection) closedShieldedSection.style.display = "none";
      if (devouredSection) devouredSection.style.display = "none";
    } else {
      graveyardEmptyEl.style.display = "none";
      if (devouredSection) devouredSection.style.display = "block";

      // 4a. Previously Marked VIP Tabs (24h retention)
      if (closedShieldedSection && closedShieldedListEl) {
        if (vipReserved.length === 0) {
          closedShieldedSection.style.display = "none";
        } else {
          closedShieldedSection.style.display = "block";
          if (countClosedShieldedEl) countClosedShieldedEl.textContent = vipReserved.length;

          vipReserved.forEach(item => {
            const card = createTabItemRow({
              containerClass: "item-card vip-shield-card",
              iconSrc: item.favIconUrl,
              title: item.title || "Untitled Tab",
              subtitle: `${formatTimeAgo(item.closedAt)} • ⏳ ${formatRemaining24h(item.closedAt)}`,
              badgeText: "🛡️ VIP",
              leftTitle: item.url || item.title || "",
              buttonText: "⚡ Restore",
              buttonClass: "btn-action btn-restore btn-restore-closed-vip",
              onButtonClick: () => {
                safeSendMessage({
                  type: "RESTORE_VIP_GRAVEYARD_TAB",
                  payload: { id: item.id }
                }, () => refreshData());
              }
            });
            closedShieldedListEl.appendChild(card);
          });
        }
      }

      // 4b. Devoured Tabs
      if (graves.length === 0) {
        if (devouredSubEmpty) devouredSubEmpty.style.display = "block";
      } else {
        if (devouredSubEmpty) devouredSubEmpty.style.display = "none";
        graves.forEach(item => {
          const card = createTabItemRow({
            iconSrc: item.favIconUrl,
            title: item.title || "Untitled Tab",
            subtitle: `${formatTimeAgo(item.eatenAt)} • Devoured`,
            buttonText: "⚡ Restore",
            buttonClass: "btn-action btn-restore",
            onButtonClick: () => {
              safeSendMessage({
                type: "RESTORE_TAB",
                payload: { graveyardId: item.id }
              }, () => refreshData());
            }
          });
          graveyardListEl.appendChild(card);
        });
      }
    }

    // 5. Non-Important Searches History
    if (countSearchesEl) countSearchesEl.textContent = cachedSearchHistory.length;
    renderSearchesList(cachedSearchHistory);
  }

  // ── Data Fetching ────────────────────────────────────────────────────────

  function refreshData() {
    safeSendMessage({ type: "GET_STATUS" }, (response) => {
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
      safeSendMessage({
        type: "SET_TAB_VIP",
        payload: { tabId: activeTab.id, isVip: true }
      }, () => refreshData());
    }
  });

  // Limit - and + buttons
  btnDecreaseLimit.addEventListener("click", () => {
    const newLimit = Math.max(1, currentSettings.safeTabLimit - 1);
    safeSendMessage({
      type: "UPDATE_SETTINGS",
      payload: { settings: { safeTabLimit: newLimit } }
    }, () => refreshData());
  });

  btnIncreaseLimit.addEventListener("click", () => {
    const newLimit = currentSettings.safeTabLimit + 1;
    safeSendMessage({
      type: "UPDATE_SETTINGS",
      payload: { settings: { safeTabLimit: newLimit } }
    }, () => refreshData());
  });

  // Theme pills
  themePills.forEach(p => {
    p.addEventListener("click", () => {
      const theme = p.getAttribute("data-theme");
      safeSendMessage({
        type: "UPDATE_SETTINGS",
        payload: { settings: { theme } }
      }, () => refreshData());
    });
  });

  // Timeout pills
  timeoutPills.forEach(p => {
    p.addEventListener("click", () => {
      const min = parseInt(p.getAttribute("data-min"), 10);
      safeSendMessage({
        type: "UPDATE_SETTINGS",
        payload: { settings: { timeoutMinutes: min } }
      }, () => refreshData());
    });
  });

  // Limit pills
  limitPills.forEach(p => {
    p.addEventListener("click", () => {
      const limit = parseInt(p.getAttribute("data-limit"), 10);
      safeSendMessage({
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
    safeSendMessage({ type: "CLEAR_GRAVEYARD" }, () => refreshData());
  });

  // Clear Previously Marked VIP Tabs
  if (btnClearClosedShielded) {
    btnClearClosedShielded.addEventListener("click", () => {
      safeSendMessage({ type: "CLEAR_VIP_GRAVEYARD" }, () => refreshData());
    });
  }

  // Restore All / Dismiss Last Chrome Session's Shielded Tabs
  if (btnRestoreAllSession) {
    btnRestoreAllSession.addEventListener("click", () => {
      safeSendMessage({ type: "RESTORE_ALL_LAST_CHROME_SHIELDED" }, () => refreshData());
    });
  }

  if (btnDismissSession) {
    btnDismissSession.addEventListener("click", () => {
      safeSendMessage({ type: "DISMISS_LAST_CHROME_SHIELDED" }, () => refreshData());
    });
  }

  // Clear Searches History
  if (btnClearSearches) {
    btnClearSearches.addEventListener("click", () => {
      safeSendMessage({ type: "CLEAR_SEARCH_HISTORY" }, () => refreshData());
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
    safeSendMessage({ type: "DEVOUR_NOW" }, (res) => {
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
