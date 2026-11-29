/**
 * Tab Battle Royale — Background Service Worker (Manifest V3)
 * Tracks open tabs, tab health based on configurable neglect timeout,
 * coordinates auto-eating when over capacity, tracks non-important search queries,
 * and synchronizes theme/settings in chrome.storage.local.
 */

const DEFAULT_SETTINGS = {
  theme: "monster",       // "monster" | "minimal" | "zen"
  timeoutMinutes: 60,     // 1 hour default (options: 60, 120, 360, 1440)
  safeTabLimit: 20,       // 20 tabs safe limit default
  autoEat: true,          // Close tab when HP reaches 0
  onboardingComplete: false
};

const DEFAULT_MONSTER = {
  name: "Nibbler",
  mood: "HAPPY",          // "HAPPY" | "HUNGRY" | "STARVING"
  totalEaten: 0,
  lastFed: Date.now()
};

// ── Search Query Extractor for Non-Important Tabs ────────────────────────

function extractSearchQuery(urlStr) {
  if (!urlStr) return null;
  try {
    const url = new URL(urlStr);
    const host = url.hostname.toLowerCase();

    if (url.protocol !== "http:" && url.protocol !== "https:") return null;

    let query = null;
    let engine = null;

    if (host.includes("google.") && (url.pathname.includes("/search") || url.searchParams.has("q"))) {
      query = url.searchParams.get("q");
      engine = "Google";
    } else if (host.includes("youtube.com") && (url.pathname.includes("/results") || url.searchParams.has("search_query"))) {
      query = url.searchParams.get("search_query");
      engine = "YouTube";
    } else if (host.includes("duckduckgo.com") && url.searchParams.has("q")) {
      query = url.searchParams.get("q");
      engine = "DuckDuckGo";
    } else if (host.includes("bing.com") && (url.pathname.includes("/search") || url.searchParams.has("q"))) {
      query = url.searchParams.get("q");
      engine = "Bing";
    } else if (host.includes("reddit.com") && (url.pathname.includes("/search") || url.searchParams.has("q"))) {
      query = url.searchParams.get("q");
      engine = "Reddit";
    } else if (host.includes("amazon.") && (url.pathname.includes("/s") || url.searchParams.has("k"))) {
      query = url.searchParams.get("k");
      engine = "Amazon";
    } else if (host.includes("wikipedia.org") && url.searchParams.has("search")) {
      query = url.searchParams.get("search");
      engine = "Wikipedia";
    } else {
      for (const param of ["q", "query", "search", "keyword"]) {
        if (url.searchParams.has(param)) {
          const val = url.searchParams.get(param);
          if (val && val.trim().length > 1 && val.trim().length < 150) {
            query = val;
            engine = host.replace(/^www\./, "");
            break;
          }
        }
      }
    }

    if (query && query.trim()) {
      return {
        query: query.trim(),
        engine: engine || "Web",
        url: urlStr
      };
    }
  } catch (e) {}
  return null;
}

// ── State Helper Functions ──────────────────────────────────────────────

async function getStoredData() {
  const data = await chrome.storage.local.get([
    "tabData",
    "graveyard",
    "searchHistory",
    "settings",
    "monster"
  ]);

  let settings = data.settings;
  if (!settings) {
    settings = { ...DEFAULT_SETTINGS };
    await chrome.storage.local.set({ settings });
  } else {
    settings = { ...DEFAULT_SETTINGS, ...settings };
  }

  return {
    tabData: data.tabData || {},
    graveyard: data.graveyard || [],
    searchHistory: data.searchHistory || [],
    settings,
    monster: { ...DEFAULT_MONSTER, ...(data.monster || {}) }
  };
}

async function saveStoredData(data) {
  await chrome.storage.local.set(data);
}

function calculateMonsterMood(tabCount, safeTabLimit) {
  if (tabCount <= safeTabLimit) {
    return "HAPPY";
  }
  const excess = tabCount - safeTabLimit;
  if (excess <= 2) {
    return "HUNGRY";
  }
  return "STARVING";
}

// ── Tab Synchronization ──────────────────────────────────────────────────

async function syncTabs() {
  const { tabData, graveyard, searchHistory, settings, monster } = await getStoredData();
  const openTabs = await chrome.tabs.query({});
  const activeIds = new Set(openTabs.map(t => t.id.toString()));

  let tabDataChanged = false;
  for (const id in tabData) {
    if (!activeIds.has(id)) {
      delete tabData[id];
      tabDataChanged = true;
    }
  }

  const now = Date.now();
  for (const tab of openTabs) {
    const id = tab.id.toString();
    if (!tabData[id]) {
      tabData[id] = {
        tabId: tab.id,
        url: tab.url || "",
        title: tab.title || "New Tab",
        favIconUrl: tab.favIconUrl || "",
        health: 100,
        maxHealth: 100,
        isVip: false,
        promptDismissed: false,
        createdAt: now,
        lastActive: tab.active ? now : now - 1000
      };
      tabDataChanged = true;
    } else {
      if (tab.title && tabData[id].title !== tab.title) {
        tabData[id].title = tab.title;
        tabDataChanged = true;
      }
      if (tab.url && tabData[id].url !== tab.url) {
        tabData[id].url = tab.url;
        tabDataChanged = true;
      }
      if (tab.favIconUrl && tabData[id].favIconUrl !== tab.favIconUrl) {
        tabData[id].favIconUrl = tab.favIconUrl;
        tabDataChanged = true;
      }
    }
  }

  monster.mood = calculateMonsterMood(openTabs.length, settings.safeTabLimit);

  await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
  return { tabData, graveyard, searchHistory, settings, monster, tabCount: openTabs.length };
}

async function broadcastState() {
  const { tabData, settings, monster, graveyard, searchHistory } = await getStoredData();
  const openTabs = await chrome.tabs.query({});
  const tabCount = openTabs.length;

  for (const tab of openTabs) {
    if (!tab.id) continue;
    const tabInfo = tabData[tab.id.toString()] || {
      tabId: tab.id,
      health: 100,
      isVip: false,
      promptDismissed: false
    };

    chrome.tabs.sendMessage(tab.id, {
      type: "STATE_UPDATED",
      payload: {
        tabInfo,
        tabCount,
        safeTabLimit: settings.safeTabLimit,
        settings,
        monster,
        graveyardCount: graveyard.length,
        searchCount: searchHistory.length
      }
    }).catch(() => {});
  }
}

// ── Dynamic Health Drain Cycle (Alarm) ───────────────────────────────────

async function processMonsterCycle() {
  const { tabData, graveyard, searchHistory, settings, monster } = await getStoredData();
  const openTabs = await chrome.tabs.query({});
  const tabCount = openTabs.length;
  const activeTabs = await chrome.tabs.query({ active: true });
  const activeTabIds = new Set(activeTabs.map(t => t.id));

  monster.mood = calculateMonsterMood(tabCount, settings.safeTabLimit);

  if (tabCount <= settings.safeTabLimit) {
    for (const id in tabData) {
      if (tabData[id].health < 100) {
        tabData[id].health = Math.min(100, tabData[id].health + 10);
      }
    }
    await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
    await broadcastState();
    return;
  }

  const timeoutMin = Math.max(10, settings.timeoutMinutes || 60);
  const drainPerMinute = 100 / timeoutMin;

  for (const tab of openTabs) {
    const id = tab.id.toString();
    const entry = tabData[id];
    if (!entry) continue;

    if (activeTabIds.has(tab.id)) {
      entry.health = 100;
      entry.lastActive = Date.now();
      continue;
    }

    if (entry.isVip) {
      entry.health = 100;
      continue;
    }

    entry.health = Math.max(0, Math.round((entry.health - drainPerMinute) * 100) / 100);
  }

  const zeroHealthTabs = openTabs
    .map(t => tabData[t.id.toString()])
    .filter(entry => entry && !entry.isVip && !activeTabIds.has(entry.tabId) && entry.health <= 0)
    .sort((a, b) => (a.lastActive || a.createdAt) - (b.lastActive || b.createdAt));

  if (zeroHealthTabs.length > 0 && settings.autoEat) {
    const tabToEat = zeroHealthTabs[0];

    graveyard.unshift({
      id: "grave_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      tabId: tabToEat.tabId,
      url: tabToEat.url,
      title: tabToEat.title || "Untitled Tab",
      favIconUrl: tabToEat.favIconUrl,
      eatenAt: Date.now(),
      reason: `Tab neglected past ${settings.timeoutMinutes || 60}m limit.`
    });

    if (graveyard.length > 50) {
      graveyard.pop();
    }

    monster.totalEaten += 1;
    monster.lastFed = Date.now();

    delete tabData[tabToEat.tabId.toString()];
    try {
      await chrome.tabs.remove(tabToEat.tabId);
    } catch (e) {}
  }

  const remainingTabs = await chrome.tabs.query({});
  monster.mood = calculateMonsterMood(remainingTabs.length, settings.safeTabLimit);

  await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
  await broadcastState();
}

// ── Tab Lifecycle Listeners ──────────────────────────────────────────────

chrome.tabs.onCreated.addListener(async (tab) => {
  const { tabData, graveyard, searchHistory, settings, monster } = await getStoredData();
  const id = tab.id.toString();
  const now = Date.now();

  tabData[id] = {
    tabId: tab.id,
    url: tab.url || "",
    title: tab.title || "New Tab",
    favIconUrl: tab.favIconUrl || "",
    health: 100,
    maxHealth: 100,
    isVip: false,
    promptDismissed: false,
    createdAt: now,
    lastActive: now
  };

  const allTabs = await chrome.tabs.query({});
  monster.mood = calculateMonsterMood(allTabs.length, settings.safeTabLimit);

  await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
  await broadcastState();
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const { tabData, graveyard, searchHistory, settings, monster } = await getStoredData();
  const id = activeInfo.tabId.toString();

  if (tabData[id]) {
    tabData[id].health = 100;
    tabData[id].lastActive = Date.now();
    await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
  }

  await broadcastState();
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" || changeInfo.title || changeInfo.url) {
    const { tabData, graveyard, searchHistory, settings, monster } = await getStoredData();
    const id = tabId.toString();

    if (!tabData[id]) {
      tabData[id] = {
        tabId: tab.id,
        url: tab.url || "",
        title: tab.title || "New Tab",
        favIconUrl: tab.favIconUrl || "",
        health: 100,
        maxHealth: 100,
        isVip: false,
        promptDismissed: false,
        createdAt: Date.now(),
        lastActive: Date.now()
      };
    } else {
      if (tab.title) tabData[id].title = tab.title;
      if (tab.url) tabData[id].url = tab.url;
      if (tab.favIconUrl) tabData[id].favIconUrl = tab.favIconUrl;
    }

    // Capture non-important tab searches (Google, YouTube, DuckDuckGo, Reddit, etc.)
    if (tab.url && !tabData[id].isVip) {
      const searchInfo = extractSearchQuery(tab.url);
      if (searchInfo) {
        const existingIdx = searchHistory.findIndex(
          s => s.query.toLowerCase() === searchInfo.query.toLowerCase() && s.engine === searchInfo.engine
        );
        if (existingIdx !== -1) {
          searchHistory[existingIdx].timestamp = Date.now();
          searchHistory[existingIdx].url = searchInfo.url;
          if (tab.title) searchHistory[existingIdx].tabTitle = tab.title;
        } else {
          searchHistory.unshift({
            id: "search_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
            query: searchInfo.query,
            engine: searchInfo.engine,
            url: searchInfo.url,
            tabTitle: tab.title || searchInfo.query,
            timestamp: Date.now()
          });
          if (searchHistory.length > 100) searchHistory.pop();
        }
      }
    }

    await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
    await broadcastState();
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const { tabData, graveyard, searchHistory, settings, monster } = await getStoredData();
  const id = tabId.toString();

  if (tabData[id]) {
    delete tabData[id];
  }

  const remaining = await chrome.tabs.query({});
  monster.mood = calculateMonsterMood(remaining.length, settings.safeTabLimit);

  await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
  await broadcastState();
});

// ── Alarms & Initialization ──────────────────────────────────────────────

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "MONSTER_HEALTH_TICK") {
    processMonsterCycle();
  }
});

function setupAlarm() {
  chrome.alarms.create("MONSTER_HEALTH_TICK", {
    periodInMinutes: 1,
    delayInMinutes: 1
  });
}

chrome.runtime.onInstalled.addListener(async (details) => {
  setupAlarm();
  await syncTabs();
  await broadcastState();

  if (details.reason === "install") {
    chrome.tabs.create({ url: "onboarding.html" });
  }
});

chrome.runtime.onStartup.addListener(async () => {
  setupAlarm();
  await syncTabs();
  await broadcastState();
});

// ── Message Dispatcher ───────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    const { type, payload } = message;
    const { tabData, graveyard, searchHistory, settings, monster } = await getStoredData();
    const openTabs = await chrome.tabs.query({});
    const tabCount = openTabs.length;

    switch (type) {
      case "GET_STATUS": {
        const targetTabId = (sender.tab && sender.tab.id) ? sender.tab.id.toString() : null;
        const currentTab = targetTabId && tabData[targetTabId] ? tabData[targetTabId] : null;

        sendResponse({
          success: true,
          currentTab,
          tabCount,
          safeTabLimit: settings.safeTabLimit,
          settings,
          monster,
          graveyard,
          searchHistory: searchHistory || [],
          allTabs: Object.values(tabData)
        });
        break;
      }

      case "SET_TAB_VIP": {
        const targetId = payload.tabId ? payload.tabId.toString() : (sender.tab ? sender.tab.id.toString() : null);
        if (targetId && tabData[targetId]) {
          tabData[targetId].isVip = !!payload.isVip;
          tabData[targetId].promptDismissed = true;
          if (payload.isVip) {
            tabData[targetId].health = 100;
          }
          await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
          await broadcastState();
          sendResponse({ success: true, tabInfo: tabData[targetId] });
        } else {
          sendResponse({ success: false, error: "Tab not found" });
        }
        break;
      }

      case "DISMISS_PROMPT": {
        const targetId = payload.tabId ? payload.tabId.toString() : (sender.tab ? sender.tab.id.toString() : null);
        if (targetId && tabData[targetId]) {
          tabData[targetId].promptDismissed = true;
          await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
          sendResponse({ success: true });
        } else {
          sendResponse({ success: false });
        }
        break;
      }

      case "RESTORE_TAB": {
        const idx = graveyard.findIndex(g => g.id === payload.graveyardId);
        if (idx !== -1) {
          const restored = graveyard.splice(idx, 1)[0];
          await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
          await chrome.tabs.create({ url: restored.url });
          await syncTabs();
          await broadcastState();
          sendResponse({ success: true, graveyard });
        } else {
          sendResponse({ success: false, error: "Graveyard entry not found" });
        }
        break;
      }

      case "CLEAR_GRAVEYARD": {
        await saveStoredData({ tabData, graveyard: [], searchHistory, settings, monster });
        await broadcastState();
        sendResponse({ success: true });
        break;
      }

      case "CLEAR_SEARCH_HISTORY": {
        await saveStoredData({ tabData, graveyard, searchHistory: [], settings, monster });
        await broadcastState();
        sendResponse({ success: true, searchHistory: [] });
        break;
      }

      case "DELETE_SEARCH_ENTRY": {
        const updated = (searchHistory || []).filter(s => s.id !== payload.searchId);
        await saveStoredData({ tabData, graveyard, searchHistory: updated, settings, monster });
        await broadcastState();
        sendResponse({ success: true, searchHistory: updated });
        break;
      }

      case "UPDATE_SETTINGS": {
        const newSettings = { ...settings, ...(payload.settings || {}) };
        monster.mood = calculateMonsterMood(tabCount, newSettings.safeTabLimit);
        await saveStoredData({ tabData, graveyard, searchHistory, settings: newSettings, monster });
        await broadcastState();
        sendResponse({ success: true, settings: newSettings, monster });
        break;
      }

      case "DEVOUR_NOW": {
        const activeTabs = await chrome.tabs.query({ active: true });
        const activeIds = new Set(activeTabs.map(t => t.id));

        const candidates = openTabs
          .map(t => tabData[t.id.toString()])
          .filter(e => e && !e.isVip && !activeIds.has(e.tabId))
          .sort((a, b) => a.health - b.health || (a.lastActive || a.createdAt) - (b.lastActive || b.createdAt));

        if (candidates.length > 0) {
          const target = candidates[0];
          graveyard.unshift({
            id: "grave_" + Date.now(),
            tabId: target.tabId,
            url: target.url,
            title: target.title || "Untitled Tab",
            favIconUrl: target.favIconUrl,
            eatenAt: Date.now(),
            reason: "Manually sacrificed from extension controls!"
          });
          monster.totalEaten += 1;
          delete tabData[target.tabId.toString()];
          try {
            await chrome.tabs.remove(target.tabId);
          } catch (e) {}

          const remaining = await chrome.tabs.query({});
          monster.mood = calculateMonsterMood(remaining.length, settings.safeTabLimit);
          await saveStoredData({ tabData, graveyard, searchHistory, settings, monster });
          await broadcastState();
          sendResponse({ success: true, devoured: target.title });
        } else {
          sendResponse({ success: false, message: "No expendable tabs available to devour!" });
        }
        break;
      }

      default:
        sendResponse({ success: false, error: "Unknown action" });
    }
  })();

  return true;
});
