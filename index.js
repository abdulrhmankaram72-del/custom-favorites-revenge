"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// index.ts
var files_3_exports = {};
__export(files_3_exports, {
  default: () => files_3_default
});
module.exports = __toCommonJS(files_3_exports);

// patches.ts
var import_commands = require("@vendetta/commands");
var import_metro2 = require("@vendetta/metro");
var import_patcher = require("@vendetta/patcher");
var import_utils = require("@vendetta/utils");

// entries.ts
var entryKey = (e) => `${e.kind}:${e.id}`;
var emptyState = () => ({ categories: [], uncategorized: [] });
var cloneEntry = (e) => ({ ...e });
function cloneState(s) {
  return {
    uncategorized: s.uncategorized.map(cloneEntry),
    categories: s.categories.map((c) => ({ ...c, items: c.items.map(cloneEntry) }))
  };
}
function allEntries(s) {
  return [...s.uncategorized, ...s.categories.flatMap((c) => c.items)];
}
var userName = (u) => u?.globalName || u?.global_name || u?.username || "Unknown User";
function channelName(ch, getUser) {
  if (ch.type === 1 || ch.type === 3) {
    if (ch.name)
      return ch.name;
    const names = (ch.recipients ?? []).map((id) => {
      const u = getUser(id);
      return u ? userName(u) : null;
    }).filter((n) => !!n);
    return names.join(", ") || "Unknown";
  }
  return ch.name ?? "unknown";
}
function makeEntryFromChannel(ch, getUser) {
  return { kind: "channel", id: ch.id, guildId: ch.guild_id ?? null, name: channelName(ch, getUser) };
}
function makeEntryFromUser(user) {
  return { kind: "user", id: user.id, guildId: null, name: userName(user) };
}

// host.ts
var import_metro = require("@vendetta/metro");
var metroCommon = __toESM(require("@vendetta/metro/common"));
var import_plugin = require("@vendetta/plugin");
var vendettaStorage = __toESM(require("@vendetta/storage"));
var vendettaUi = __toESM(require("@vendetta/ui"));
var import_toasts = require("@vendetta/ui/toasts");

// storage.ts
var STORE_KEY = "CustomFavorites_state_v1";
function cleanEntry(e) {
  if (!e || e.kind !== "channel" && e.kind !== "user" || typeof e.id !== "string")
    return null;
  return {
    kind: e.kind,
    id: e.id,
    guildId: typeof e.guildId === "string" ? e.guildId : null,
    name: typeof e.name === "string" ? e.name : "Unknown"
  };
}
function cleanList(list) {
  return Array.isArray(list) ? list.map(cleanEntry).filter((e) => e !== null) : [];
}
function sanitizeState(raw) {
  if (!raw || typeof raw !== "object")
    return emptyState();
  const r = raw;
  const categories = Array.isArray(r.categories) ? r.categories.filter((c) => c && typeof c.id === "string" && typeof c.name === "string").map((c) => ({
    id: c.id,
    name: c.name,
    collapsed: !!c.collapsed,
    items: cleanList(c.items)
  })) : [];
  return { categories, uncategorized: cleanList(r.uncategorized) };
}
async function loadState(adapter) {
  return sanitizeState(await adapter.get(STORE_KEY));
}
async function saveState(adapter, state) {
  await adapter.set(STORE_KEY, cloneState(state));
}
function createObjectStorageAdapter(target) {
  return {
    get: (key) => target[key],
    set: (key, value) => {
      target[key] = value;
    }
  };
}

// host.ts
var common = metroCommon;
var ui = vendettaUi;
var React = common.React;
var RN = common.ReactNative;
var NavigationNative = common.NavigationNative;
var semanticColors = ui.semanticColors ?? {};
function createStyleSheet(styles) {
  const make = common.stylesheet?.createThemedStyleSheet ?? RN?.StyleSheet?.create;
  return typeof make === "function" ? make(styles) : styles;
}
function findStore(name) {
  try {
    return (0, import_metro.findByStoreName)(name);
  } catch {
    return void 0;
  }
}
function findStores() {
  return {
    ChannelStore: findStore("ChannelStore"),
    ReadStateStore: findStore("ReadStateStore"),
    UserGuildSettingsStore: findStore("UserGuildSettingsStore"),
    UserStore: findStore("UserStore"),
    GuildStore: findStore("GuildStore"),
    SelectedChannelStore: findStore("SelectedChannelStore")
  };
}
var createStorageAdapter = () => createObjectStorageAdapter(import_plugin.storage);
async function waitForStorage() {
  try {
    const wait = vendettaStorage.awaitSyncWrapper;
    if (typeof wait === "function")
      await wait(import_plugin.storage);
  } catch (err) {
    console.warn("[CustomFavorites] could not await plugin storage", err);
  }
}
var isDebug = () => !!import_plugin.storage.debug;
function toast(message) {
  try {
    (0, import_toasts.showToast)(message);
  } catch {
  }
}
function attempt(fn) {
  try {
    const result = fn();
    if (result && typeof result.catch === "function")
      result.catch(() => {
      });
    return true;
  } catch {
    return false;
  }
}
function openDiscordUrl(link) {
  const urlUtils = common.url;
  if (typeof urlUtils?.openDeeplink === "function" && attempt(() => urlUtils.openDeeplink(link)))
    return;
  if (typeof urlUtils?.openURL === "function" && attempt(() => urlUtils.openURL(link)))
    return;
  attempt(() => RN?.Linking?.openURL?.(link));
}
function openChannelLink(guildId, channelId) {
  openDiscordUrl(`https://discord.com/channels/${guildId ?? "@me"}/${channelId}`);
}
function openUserDm(userId) {
  try {
    const actions = (0, import_metro.findByProps)("openPrivateChannel");
    if (typeof actions?.openPrivateChannel === "function" && attempt(() => actions.openPrivateChannel(userId)))
      return;
  } catch {
  }
  openDiscordUrl(`https://discord.com/users/${userId}`);
}
function dismissScreens(navigation, max = 5) {
  for (let i = 0; i < max; i++) {
    try {
      if (!navigation?.canGoBack?.())
        return;
      navigation.goBack();
    } catch {
      return;
    }
  }
}

// sheets.ts
var CHANNEL_SHEET_KEY = /^channel(longpress|action|options)/i;
var USER_SHEET_KEY = /^user(profile|action|overflow|longpress)/i;
function classifySheetKey(key) {
  if (typeof key !== "string")
    return null;
  if (CHANNEL_SHEET_KEY.test(key))
    return "channel";
  if (USER_SHEET_KEY.test(key))
    return "user";
  return null;
}
function extractSheetTarget(kind, props) {
  if (!props || typeof props !== "object")
    return null;
  const id = kind === "channel" ? props.channel?.id ?? props.channelId : props.user?.id ?? props.userId;
  return typeof id === "string" && id ? { kind, id } : null;
}

// patches.ts
var ROW_KEY = "customfavorites-toggle";
function installCommand(rt) {
  return (0, import_commands.registerCommand)({
    name: "favorite",
    displayName: "favorite",
    description: "Add or remove the current channel from Favorites",
    displayDescription: "Add or remove the current channel from Favorites",
    options: [],
    applicationId: "-1",
    inputType: 1,
    type: 1,
    execute: (_args, ctx) => {
      const channelId = ctx?.channel?.id;
      if (typeof channelId !== "string") {
        toast("Open a channel first");
        return;
      }
      rt.toggleEntry(rt.entryForChannel(channelId));
    }
  });
}
function installSheetPatches(rt) {
  const LazyActionSheet = (0, import_metro2.findByProps)("openLazy", "hideActionSheet");
  const ActionSheetRow = (0, import_metro2.findByProps)("ActionSheetRow")?.ActionSheetRow;
  if (typeof LazyActionSheet?.openLazy !== "function" || !ActionSheetRow) {
    throw new Error("action sheet modules not found");
  }
  const isRow = (node) => node?.type === ActionSheetRow || node?.type?.name === "ActionSheetRow";
  const unpatches = /* @__PURE__ */ new Set();
  const patched = /* @__PURE__ */ new WeakSet();
  const inject = (kind, props, tree) => {
    const target = extractSheetTarget(kind, props);
    if (!target)
      return;
    const rows = (0, import_utils.findInReactTree)(tree, (node) => Array.isArray(node) && node.some(isRow));
    if (!Array.isArray(rows) || rows.some((node) => node?.key === ROW_KEY))
      return;
    const entry = rt.entryForTarget(target);
    const favorited = rt.store.has(entryKey(entry));
    rows.push(React.createElement(ActionSheetRow, {
      key: ROW_KEY,
      label: favorited ? "Remove from Favorites" : "Add to Favorites",
      onPress: () => {
        LazyActionSheet.hideActionSheet?.();
        rt.toggleEntry(entry);
      }
    }));
  };
  const unpatchOpen = (0, import_patcher.before)("openLazy", LazyActionSheet, (args) => {
    const [componentPromise, key] = args;
    const kind = classifySheetKey(key);
    if (isDebug())
      console.log(`[CustomFavorites] action sheet "${String(key)}" -> ${kind ?? "ignored"}`);
    if (!kind || typeof componentPromise?.then !== "function")
      return;
    componentPromise.then((instance) => {
      if (!instance || typeof instance.default !== "function" || patched.has(instance))
        return;
      patched.add(instance);
      unpatches.add((0, import_patcher.after)("default", instance, (callArgs, tree) => {
        try {
          inject(kind, callArgs[0], tree);
        } catch (err) {
          console.warn("[CustomFavorites] could not add the Favorites row", err);
        }
      }));
    }).catch(() => {
    });
  });
  return () => {
    unpatchOpen();
    for (const unpatch of unpatches) {
      try {
        unpatch();
      } catch {
      }
    }
    unpatches.clear();
  };
}
function installEntryPoints(rt) {
  const cleanups = [];
  const install = (name, fn) => {
    try {
      cleanups.push(fn());
    } catch (err) {
      console.warn(`[CustomFavorites] ${name} unavailable on this build`, err);
    }
  };
  install("/favorite command", () => installCommand(rt));
  install("action sheet entry points", () => installSheetPatches(rt));
  return () => {
    for (const cleanup of cleanups.splice(0)) {
      try {
        cleanup();
      } catch {
      }
    }
  };
}

// alerts.ts
var NO_ALERT = Object.freeze({ mentions: 0, unread: false });
var EMPTY_SUMMARY = Object.freeze({ mentions: 0, unread: false, keys: "" });
var formatCount = (n) => n > 99 ? "99+" : String(n);
var hasAlert = (s) => s.unread || s.mentions > 0;
var alertKeySet = (s) => new Set(s.keys ? s.keys.split("|") : []);
function safe(read, fallback) {
  try {
    return read();
  } catch {
    return fallback;
  }
}
function createAlertResolver(stores) {
  function alertFor(channelId, guildId) {
    if (!channelId)
      return NO_ALERT;
    const mentions = safe(() => Number(stores.readState?.getMentionCount(channelId)) || 0, 0);
    let unread = safe(() => !!stores.readState?.hasUnread(channelId), false);
    if (unread && mentions === 0 && guildId) {
      if (safe(() => !!stores.settings?.isChannelMuted(guildId, channelId), false))
        unread = false;
    }
    return { mentions, unread: unread || mentions > 0 };
  }
  function entryChannelId(entry) {
    if (entry.kind === "channel")
      return entry.id;
    return safe(() => stores.channels?.getDMFromUserId(entry.id) ?? null, null);
  }
  function entryAlert(entry) {
    if (entry.kind === "user")
      return alertFor(entryChannelId(entry), null);
    const guildId = safe(() => stores.channels?.getChannel(entry.id)?.guild_id ?? null, null) ?? entry.guildId ?? null;
    return alertFor(entry.id, guildId);
  }
  function summarizeAlerts(entries) {
    let mentions = 0;
    let unread = false;
    const keys = [];
    for (const e of entries) {
      const a = entryAlert(e);
      if (a.unread || a.mentions > 0) {
        mentions += a.mentions;
        unread = true;
        keys.push(entryKey(e));
      }
    }
    return { mentions, unread, keys: keys.join("|") };
  }
  return { alertFor, entryChannelId, entryAlert, summarizeAlerts };
}
function subscribeToStores(stores, listener) {
  const attached = [];
  for (const store of stores) {
    try {
      const s = store;
      if (s && typeof s.addChangeListener === "function") {
        s.addChangeListener(listener);
        attached.push(s);
      }
    } catch {
    }
  }
  return () => {
    for (const s of attached) {
      try {
        s.removeChangeListener?.(listener);
      } catch {
      }
    }
  };
}

// store.ts
var defaultId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function locateIn(state, key) {
  let index = state.uncategorized.findIndex((e) => entryKey(e) === key);
  if (index >= 0)
    return { categoryId: null, index };
  for (const c of state.categories) {
    index = c.items.findIndex((e) => entryKey(e) === key);
    if (index >= 0)
      return { categoryId: c.id, index };
  }
  return null;
}
function listIn(state, categoryId) {
  if (categoryId === null)
    return state.uncategorized;
  return state.categories.find((c) => c.id === categoryId)?.items ?? null;
}
var FavoritesStore = class {
  constructor(adapter, options = {}) {
    this.adapter = adapter;
    this.state = emptyState();
    this.listeners = /* @__PURE__ */ new Set();
    this.saveChain = Promise.resolve();
    this.persistEnabled = true;
    /* ---- subscription (stable references, safe to pass directly to useSyncExternalStore) ---- */
    this.getState = () => this.state;
    this.subscribe = (listener) => {
      this.listeners.add(listener);
      return () => {
        this.listeners.delete(listener);
      };
    };
    this.onError = options.onError ?? ((err) => console.error("[CustomFavorites]", err));
    this.generateId = options.generateId ?? defaultId;
  }
  /* ---- lifecycle ---- */
  /**
   * Loads saved data. If the adapter itself fails, starts empty and DISABLES saving so
   * unreadable data is never overwritten; call load() again to retry.
   */
  async load() {
    try {
      this.state = await loadState(this.adapter);
      this.persistEnabled = true;
    } catch (err) {
      this.state = emptyState();
      this.persistEnabled = false;
      this.onError(err);
    }
    this.emit();
  }
  /** Resolves once every queued save has been written. */
  flush() {
    return this.saveChain;
  }
  /* ---- queries ---- */
  locate(key) {
    return locateIn(this.state, key);
  }
  has(key) {
    return this.locate(key) !== null;
  }
  getCategory(id) {
    return this.state.categories.find((c) => c.id === id);
  }
  allEntries() {
    return allEntries(this.state);
  }
  /* ---- entries ---- */
  /** Adds (or moves, if already favorited) an entry to the end of a category (null = uncategorized). */
  addEntry(entry, categoryId) {
    this.mutate((d) => {
      const dest = listIn(d, categoryId) ?? d.uncategorized;
      const loc = locateIn(d, entryKey(entry));
      if (loc)
        listIn(d, loc.categoryId)?.splice(loc.index, 1);
      dest.push({ ...entry });
    });
  }
  removeEntry(key) {
    this.mutate((d) => {
      const loc = locateIn(d, key);
      if (!loc)
        return false;
      listIn(d, loc.categoryId)?.splice(loc.index, 1);
    });
  }
  /** Moves an entry to a category, optionally placing it before another entry (reordering). */
  moveEntry(key, categoryId, beforeKey) {
    if (key === beforeKey)
      return;
    this.mutate((d) => {
      const loc = locateIn(d, key);
      const dest = listIn(d, categoryId);
      if (!loc || !dest)
        return false;
      const [entry] = listIn(d, loc.categoryId).splice(loc.index, 1);
      let at = beforeKey ? dest.findIndex((e) => entryKey(e) === beforeKey) : -1;
      if (at < 0)
        at = dest.length;
      dest.splice(at, 0, entry);
    });
  }
  /** Moves an entry one step up (-1) or down (+1) inside its own list. */
  shiftEntry(key, dir) {
    this.mutate((d) => {
      const loc = locateIn(d, key);
      const list = loc ? listIn(d, loc.categoryId) : null;
      if (!loc || !list)
        return false;
      const j = loc.index + dir;
      if (j < 0 || j >= list.length)
        return false;
      const [entry] = list.splice(loc.index, 1);
      list.splice(j, 0, entry);
    });
  }
  /* ---- categories ---- */
  /** Returns the new category, or null if the name is empty. */
  createCategory(name) {
    const clean = name.trim();
    if (!clean)
      return null;
    const category = { id: this.generateId(), name: clean, collapsed: false, items: [] };
    this.mutate((d) => {
      d.categories.push({ ...category, items: [] });
    });
    return category;
  }
  renameCategory(id, name) {
    const clean = name.trim();
    if (!clean)
      return;
    this.mutate((d) => {
      const cat = d.categories.find((c) => c.id === id);
      if (!cat || cat.name === clean)
        return false;
      cat.name = clean;
    });
  }
  /** Deletes a category; its entries move to uncategorized. */
  deleteCategory(id) {
    this.mutate((d) => {
      const i = d.categories.findIndex((c) => c.id === id);
      if (i < 0)
        return false;
      d.uncategorized.push(...d.categories[i].items);
      d.categories.splice(i, 1);
    });
  }
  toggleCategory(id) {
    this.mutate((d) => {
      const cat = d.categories.find((c) => c.id === id);
      if (!cat)
        return false;
      cat.collapsed = !cat.collapsed;
    });
  }
  setAllCollapsed(collapsed) {
    this.mutate((d) => {
      if (d.categories.every((c) => c.collapsed === collapsed))
        return false;
      for (const c of d.categories)
        c.collapsed = collapsed;
    });
  }
  /** Moves a category up (-1) or down (+1) in the list. */
  shiftCategory(id, dir) {
    this.mutate((d) => {
      const i = d.categories.findIndex((c) => c.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= d.categories.length)
        return false;
      const [cat] = d.categories.splice(i, 1);
      d.categories.splice(j, 0, cat);
    });
  }
  /* ---- internals ---- */
  /** Runs `fn` on a copy; if it doesn't return false, publishes the copy and saves. */
  mutate(fn) {
    const draft = cloneState(this.state);
    if (fn(draft) === false)
      return false;
    this.state = draft;
    this.emit();
    this.persist();
    return true;
  }
  persist() {
    if (!this.persistEnabled)
      return;
    const snapshot = this.state;
    this.saveChain = this.saveChain.then(() => saveState(this.adapter, snapshot)).catch((err) => this.onError(err));
  }
  emit() {
    for (const l of [...this.listeners])
      l();
  }
};

// runtime.ts
var FavoritesRuntime = class {
  constructor() {
    this.stores = findStores();
    this.ready = false;
    this.stopped = false;
    this.readyListeners = /* @__PURE__ */ new Set();
    this.onReady = (listener) => {
      this.readyListeners.add(listener);
      return () => {
        this.readyListeners.delete(listener);
      };
    };
    /* ---- Discord lookups ---- */
    this.getUser = (id) => {
      try {
        return this.stores.UserStore?.getUser(id);
      } catch {
        return void 0;
      }
    };
    this.store = new FavoritesStore(createStorageAdapter(), {
      onError: (err) => console.error("[CustomFavorites]", err)
    });
    this.resolver = createAlertResolver({
      channels: this.stores.ChannelStore,
      readState: this.stores.ReadStateStore,
      settings: this.stores.UserGuildSettingsStore
    });
    this.watchedStores = [
      this.stores.ChannelStore,
      this.stores.ReadStateStore,
      this.stores.UserGuildSettingsStore,
      this.stores.UserStore,
      this.stores.GuildStore,
      this.stores.SelectedChannelStore
    ].filter(Boolean);
  }
  get isReady() {
    return this.ready;
  }
  async start() {
    try {
      await waitForStorage();
      if (this.stopped)
        return;
      await this.store.load();
    } catch (err) {
      console.error("[CustomFavorites] failed to start", err);
    } finally {
      if (!this.stopped) {
        this.ready = true;
        for (const l of [...this.readyListeners])
          l();
      }
    }
  }
  stop() {
    this.stopped = true;
    this.ready = false;
    this.readyListeners.clear();
    void this.store.flush();
  }
  selectedChannelId() {
    try {
      const result = this.stores.SelectedChannelStore?.getChannelId?.();
      if (result == null || typeof result !== "string")
        return null;
      return result;
    } catch {
      return null;
    }
  }
  entryForChannel(channelId) {
    let channel;
    try {
      channel = this.stores.ChannelStore?.getChannel(channelId);
    } catch {
    }
    return makeEntryFromChannel(channel ?? { id: channelId, type: 0, name: "unknown" }, this.getUser);
  }
  entryForUser(userId) {
    return makeEntryFromUser(this.getUser(userId) ?? { id: userId });
  }
  entryForTarget(target) {
    return target.kind === "channel" ? this.entryForChannel(target.id) : this.entryForUser(target.id);
  }
  /* ---- Actions ---- */
  /** Adds to uncategorized, or removes if already favorited. Shows a toast. */
  toggleEntry(entry) {
    const key = entryKey(entry);
    if (this.store.has(key)) {
      this.store.removeEntry(key);
      toast("Removed from Favorites");
      return "removed";
    }
    this.store.addEntry(entry, null);
    toast("Added to Favorites");
    return "added";
  }
  openEntry(entry) {
    if (entry.kind === "channel") {
      let guildId = entry.guildId ?? null;
      try {
        const ch = this.stores.ChannelStore?.getChannel(entry.id);
        guildId = ch?.guild_id ?? guildId;
      } catch {
      }
      openChannelLink(guildId, entry.id);
      return;
    }
    const dm = this.resolver.entryChannelId(entry);
    if (dm)
      openChannelLink(null, dm);
    else
      openUserDm(entry.id);
  }
};
var current = null;
var getRuntime = () => current;
function startRuntime() {
  current?.stop();
  current = new FavoritesRuntime();
  void current.start();
  return current;
}
function stopRuntime() {
  current?.stop();
  current = null;
}

// rows.ts
function buildRows(state, o) {
  const rows = [];
  const pushEntries = (entries, categoryId, collapsed, alertKeys) => {
    entries.forEach((entry, index) => {
      const key = entryKey(entry);
      const channelId = o.entryChannelId(entry);
      const selected = channelId !== null && channelId === o.selectedChannelId;
      if (collapsed && !selected && !alertKeys.has(key))
        return;
      const alert = o.entryAlert(entry);
      rows.push({
        type: "entry",
        key,
        entry,
        categoryId,
        alert,
        selected,
        alerting: !selected && (alert.unread || alert.mentions > 0),
        index,
        count: entries.length
      });
    });
  };
  pushEntries(state.uncategorized, null, false, /* @__PURE__ */ new Set());
  state.categories.forEach((category, position) => {
    const summary = o.summarize(category.items);
    rows.push({ type: "header", key: `cat:${category.id}`, category, summary, position: position ?? 0, total: state.categories.length });
    pushEntries(category.items, category.id, category.collapsed ?? false, alertKeySet(summary));
  });
  if (rows.length === 0)
    rows.push({ type: "empty", key: "empty" });
  return rows;
}

// display.ts
function safe2(read, fallback) {
  try {
    return read();
  } catch {
    return fallback;
  }
}
function glyphFor(type) {
  if (type === 2 || type === 13)
    return "\u{1F50A}";
  if (type === 1 || type === 3)
    return "@";
  return "#";
}
var userLookup = (stores) => (id) => safe2(() => stores.UserStore?.getUser(id), void 0);
var guildName = (stores, guildId) => guildId ? safe2(() => stores.GuildStore?.getGuild(guildId)?.name ?? "", "") : "";
function describeEntry(entry, stores) {
  const getUser = userLookup(stores);
  if (entry.kind === "user") {
    const user = getUser(entry.id);
    return {
      name: user ? userName(user) : entry.name,
      glyph: "@",
      subtitle: "Direct message",
      missing: !user,
      guildId: null,
      channelId: safe2(() => stores.ChannelStore?.getDMFromUserId(entry.id) ?? null, null)
    };
  }
  const channel = safe2(() => stores.ChannelStore?.getChannel(entry.id) ?? void 0, void 0);
  if (!channel) {
    return { name: entry.name, glyph: "#", subtitle: "Channel unavailable", missing: true, guildId: entry.guildId ?? null, channelId: entry.id };
  }
  return {
    name: channelName(channel, getUser),
    glyph: glyphFor(channel.type),
    subtitle: guildName(stores, channel.guild_id),
    missing: false,
    guildId: channel.guild_id ?? null,
    channelId: channel.id
  };
}
var SELECTABLE_TYPES = /* @__PURE__ */ new Set([0, 1, 2, 3, 5, 13, 15, 16]);
function listChannelOptions(stores) {
  const found = /* @__PURE__ */ new Map();
  const store = stores.ChannelStore;
  safe2(() => {
    const all = store?.loadAllGuildAndPrivateChannelsFromDisk?.();
    if (all)
      for (const ch of Object.values(all))
        found.set(ch.id, ch);
  }, void 0);
  safe2(() => {
    for (const ch of store?.getSortedPrivateChannels?.() ?? [])
      found.set(ch.id, ch);
  }, void 0);
  safe2(() => {
    const guilds = stores.GuildStore?.getGuilds?.() ?? {};
    for (const g of Object.values(guilds)) {
      const channels = store?.getMutableGuildChannelsForGuild?.(g.id);
      if (channels)
        for (const ch of Object.values(channels))
          found.set(ch.id, ch);
    }
  }, void 0);
  const getUser = userLookup(stores);
  return [...found.values()].filter((ch) => SELECTABLE_TYPES.has(ch.type)).map((channel) => ({ channel, name: channelName(channel, getUser), guild: guildName(stores, channel.guild_id), glyph: glyphFor(channel.type) })).sort((a, b) => (a.guild === "" ? 0 : 1) - (b.guild === "" ? 0 : 1) || a.guild.localeCompare(b.guild) || a.name.localeCompare(b.name));
}

// hooks.ts
function useExternalStore(subscribe, getSnapshot) {
  const [snapshot, setSnapshot] = React.useState(getSnapshot);
  React.useEffect(() => {
    const update = () => setSnapshot(getSnapshot());
    update();
    return subscribe(update);
  }, [subscribe, getSnapshot]);
  return snapshot;
}
function useStoreVersion(stores, delayMs = 60) {
  const [version, setVersion] = React.useState(0);
  React.useEffect(() => {
    let timer = null;
    const bump = () => {
      if (timer)
        return;
      timer = setTimeout(() => {
        timer = null;
        setVersion((v) => v + 1);
      }, delayMs);
    };
    const unsubscribe = subscribeToStores(stores, bump);
    return () => {
      unsubscribe();
      if (timer)
        clearTimeout(timer);
    };
  }, [stores, delayMs]);
  return version;
}
function useRuntimeReady() {
  const [, force] = React.useReducer((x) => x + 1, 0);
  React.useEffect(() => getRuntime()?.onReady(force), []);
  const rt = getRuntime();
  return rt && rt.isReady ? rt : null;
}

// theme.ts
var DANGER = "#da373c";
var BRAND = "#5865F2";
var token = (name, fallback) => semanticColors[name] ?? fallback;
function createStyles() {
  const bg = token("BACKGROUND_SECONDARY", "#2b2d31");
  const card = token("BACKGROUND_SECONDARY_ALT", "#232428");
  const field = token("BACKGROUND_TERTIARY", "#1e1f22");
  const hover = token("BACKGROUND_MODIFIER_HOVER", "rgba(78,80,88,0.3)");
  const selected = token("BACKGROUND_MODIFIER_SELECTED", "rgba(78,80,88,0.6)");
  const accent = token("BACKGROUND_MODIFIER_ACCENT", "rgba(78,80,88,0.48)");
  const header = token("HEADER_PRIMARY", "#f2f3f5");
  const normal = token("TEXT_NORMAL", "#dbdee1");
  const muted = token("TEXT_MUTED", "#949ba4");
  const channels = token("CHANNELS_DEFAULT", "#949ba4");
  const interactive = token("INTERACTIVE_NORMAL", "#b5bac1");
  return createStyleSheet({
    screen: { flex: 1, backgroundColor: bg },
    header: { flexDirection: "row", alignItems: "center", height: 52, paddingHorizontal: 16 },
    headerTitle: { flex: 1, flexDirection: "row", alignItems: "center" },
    headerStar: { color: header, fontSize: 20 },
    headerText: { color: header, fontSize: 18, fontWeight: "700", marginLeft: 8 },
    iconButton: { paddingHorizontal: 10, paddingVertical: 4 },
    iconButtonText: { color: interactive, fontSize: 26, lineHeight: 28 },
    catRow: { flexDirection: "row", alignItems: "center", height: 44, marginHorizontal: 8, marginTop: 8, paddingHorizontal: 8 },
    catRowDivider: { marginTop: 12, borderTopWidth: 1, borderTopColor: accent },
    catName: { flexShrink: 1, color: channels, fontSize: 15, fontWeight: "500" },
    catNameAlerting: { color: header, fontWeight: "700" },
    chevron: { color: channels, fontSize: 14, marginLeft: 6 },
    spacer: { flex: 1 },
    rowWrap: { justifyContent: "center" },
    unreadPill: { position: "absolute", left: 0, top: 16, width: 4, height: 8, borderTopRightRadius: 4, borderBottomRightRadius: 4, backgroundColor: header },
    row: { flexDirection: "row", alignItems: "center", height: 40, marginHorizontal: 8, paddingHorizontal: 8, borderRadius: 6 },
    rowPressed: { backgroundColor: hover },
    rowSelected: { backgroundColor: selected },
    glyph: { width: 28, color: channels, fontSize: 20 },
    rowName: { flex: 1, color: channels, fontSize: 16, fontWeight: "500" },
    textUnread: { color: header, fontWeight: "700" },
    missing: { opacity: 0.55 },
    badge: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, marginLeft: 6, alignItems: "center", justifyContent: "center", backgroundColor: DANGER },
    badgeText: { color: "#ffffff", fontSize: 12, fontWeight: "700" },
    dot: { width: 8, height: 8, borderRadius: 4, marginLeft: 6, backgroundColor: header },
    emptyBox: { padding: 24 },
    emptyTitle: { color: header, fontSize: 16, fontWeight: "600", marginBottom: 4 },
    emptyText: { color: muted, fontSize: 14, lineHeight: 20 },
    backdrop: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "rgba(0,0,0,0.6)" },
    card: { maxHeight: "85%", borderRadius: 12, padding: 16, backgroundColor: card },
    cardTitle: { color: header, fontSize: 18, fontWeight: "700", marginBottom: 12 },
    label: { color: header, fontSize: 12, fontWeight: "700", marginBottom: 8 },
    input: { height: 44, borderRadius: 8, paddingHorizontal: 12, color: normal, backgroundColor: field },
    buttons: { flexDirection: "row", justifyContent: "flex-end", marginTop: 16 },
    button: { marginLeft: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
    buttonPrimary: { backgroundColor: BRAND },
    buttonDisabled: { opacity: 0.5 },
    buttonText: { color: normal, fontWeight: "600" },
    buttonPrimaryText: { color: "#ffffff", fontWeight: "600" },
    menuItem: { paddingVertical: 14, paddingHorizontal: 8 },
    menuText: { color: normal, fontSize: 16 },
    menuDestructive: { color: DANGER },
    menuDisabled: { opacity: 0.4 },
    chips: { flexGrow: 0, marginVertical: 8 },
    chip: { marginRight: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: hover },
    chipActive: { backgroundColor: BRAND },
    chipText: { color: normal, fontSize: 13 },
    chipTextActive: { color: "#ffffff" },
    pickList: { maxHeight: 360 },
    pickRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10 },
    pickName: { flex: 1, color: normal, fontSize: 15 },
    pickGuild: { maxWidth: "40%", marginLeft: 8, color: muted, fontSize: 12 },
    pickState: { width: 28, textAlign: "center", color: channels, fontSize: 18 },
    pickAdded: { color: "#23a559" }
  });
}
var useStyles = () => React.useMemo(createStyles, []);

// dialogs.tsx
var { Text, Pressable, FlatList, Modal, TextInput, ScrollView, View } = RN;
var noop = () => {
};
function Sheet({ onClose, styles, children }) {
  return /* @__PURE__ */ React.createElement(Modal, { transparent: true, visible: true, animationType: "fade", onRequestClose: onClose }, /* @__PURE__ */ React.createElement(Pressable, { style: styles.backdrop, onPress: onClose }, /* @__PURE__ */ React.createElement(Pressable, { style: styles.card, onPress: noop }, children)));
}
function Button({ label, onPress, styles, primary, disabled }) {
  return /* @__PURE__ */ React.createElement(
    Pressable,
    {
      disabled,
      onPress,
      style: [styles.button, primary && styles.buttonPrimary, disabled && styles.buttonDisabled]
    },
    /* @__PURE__ */ React.createElement(Text, { style: primary ? styles.buttonPrimaryText : styles.buttonText }, label)
  );
}
function NameDialog({ dialog, onClose, styles }) {
  const [value, setValue] = React.useState(dialog.initial);
  const canSubmit = value.trim().length > 0;
  const submit = () => {
    if (!canSubmit)
      return;
    dialog.onSubmit(value.trim());
    onClose();
  };
  return /* @__PURE__ */ React.createElement(Sheet, { onClose, styles }, /* @__PURE__ */ React.createElement(Text, { style: styles.cardTitle }, dialog.title), /* @__PURE__ */ React.createElement(Text, { style: styles.label }, dialog.label), /* @__PURE__ */ React.createElement(
    TextInput,
    {
      style: styles.input,
      value,
      onChangeText: setValue,
      autoFocus: true,
      maxLength: 40,
      returnKeyType: "done",
      onSubmitEditing: submit,
      placeholder: "e.g. NYX, VORTEX, Staff need",
      placeholderTextColor: "#80848e"
    }
  ), /* @__PURE__ */ React.createElement(View, { style: styles.buttons }, /* @__PURE__ */ React.createElement(Button, { label: "Cancel", onPress: onClose, styles }), /* @__PURE__ */ React.createElement(Button, { label: dialog.confirm, onPress: submit, styles, primary: true, disabled: !canSubmit })));
}
function MenuDialog({ dialog, onClose, styles }) {
  return /* @__PURE__ */ React.createElement(Sheet, { onClose, styles }, dialog.title ? /* @__PURE__ */ React.createElement(Text, { style: styles.cardTitle, numberOfLines: 1 }, dialog.title) : null, /* @__PURE__ */ React.createElement(ScrollView, { keyboardShouldPersistTaps: "handled" }, dialog.actions.map((action, i) => /* @__PURE__ */ React.createElement(
    Pressable,
    {
      key: `${i}:${action.label}`,
      disabled: action.disabled,
      style: styles.menuItem,
      onPress: () => {
        onClose();
        action.onPress();
      }
    },
    /* @__PURE__ */ React.createElement(Text, { style: [styles.menuText, action.destructive && styles.menuDestructive, action.disabled && styles.menuDisabled] }, action.label)
  ))));
}
function PickerDialog({ dialog, rt, onClose, styles }) {
  const state = useExternalStore(rt.store.subscribe, rt.store.getState);
  const [query, setQuery] = React.useState("");
  const [target, setTarget] = React.useState(dialog.categoryId ?? "");
  const options = React.useMemo(() => listChannelOptions(rt.stores), [rt]);
  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^[#@]/, "");
    const list = q ? options.filter((o) => o.name.toLowerCase().includes(q) || o.guild.toLowerCase().includes(q)) : options;
    return list.slice(0, 60);
  }, [options, query]);
  const targetId = state.categories.some((c) => c.id === target) ? target : null;
  const targets = [{ id: "", name: "Uncategorized" }, ...state.categories.map((c) => ({ id: c.id, name: c.name }))];
  return /* @__PURE__ */ React.createElement(Sheet, { onClose, styles }, /* @__PURE__ */ React.createElement(Text, { style: styles.cardTitle }, "Add to Favorites"), /* @__PURE__ */ React.createElement(
    TextInput,
    {
      style: styles.input,
      value: query,
      onChangeText: setQuery,
      autoFocus: true,
      placeholder: "Search channels and direct messages",
      placeholderTextColor: "#80848e"
    }
  ), /* @__PURE__ */ React.createElement(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, style: styles.chips, keyboardShouldPersistTaps: "handled" }, targets.map((t) => {
    const active = (targetId ?? "") === t.id;
    return /* @__PURE__ */ React.createElement(Pressable, { key: t.id || "none", style: [styles.chip, active && styles.chipActive], onPress: () => setTarget(t.id) }, /* @__PURE__ */ React.createElement(Text, { style: [styles.chipText, active && styles.chipTextActive] }, t.name));
  })), /* @__PURE__ */ React.createElement(
    FlatList,
    {
      style: styles.pickList,
      data: results,
      extraData: state,
      keyExtractor: (o) => o.channel.id,
      keyboardShouldPersistTaps: "handled",
      ListEmptyComponent: /* @__PURE__ */ React.createElement(Text, { style: styles.emptyText }, "No channels match your search."),
      renderItem: ({ item }) => {
        const key = entryKey({ kind: "channel", id: item.channel.id });
        const added = rt.store.has(key);
        return /* @__PURE__ */ React.createElement(
          Pressable,
          {
            style: styles.pickRow,
            onPress: () => added ? rt.store.removeEntry(key) : rt.store.addEntry(makeEntryFromChannel(item.channel, rt.getUser), targetId)
          },
          /* @__PURE__ */ React.createElement(Text, { style: styles.glyph }, item.glyph),
          /* @__PURE__ */ React.createElement(Text, { style: styles.pickName, numberOfLines: 1 }, item.name),
          item.guild ? /* @__PURE__ */ React.createElement(Text, { style: styles.pickGuild, numberOfLines: 1 }, item.guild) : null,
          /* @__PURE__ */ React.createElement(Text, { style: [styles.pickState, added && styles.pickAdded] }, added ? "\u2713" : "+")
        );
      }
    }
  ), /* @__PURE__ */ React.createElement(View, { style: styles.buttons }, /* @__PURE__ */ React.createElement(Button, { label: "Done", onPress: onClose, styles, primary: true })));
}
function DialogHost({ dialog, onClose, rt, styles }) {
  if (!dialog)
    return null;
  switch (dialog.type) {
    case "name":
      return /* @__PURE__ */ React.createElement(NameDialog, { dialog, onClose, styles });
    case "menu":
      return /* @__PURE__ */ React.createElement(MenuDialog, { dialog, onClose, styles });
    case "picker":
      return /* @__PURE__ */ React.createElement(PickerDialog, { dialog, rt, onClose, styles });
  }
}

// FavoritesScreen.tsx
var { View: View2, Text: Text2, Pressable: Pressable2, FlatList: FlatList2 } = RN;
function Badge({ count, styles }) {
  return /* @__PURE__ */ React.createElement(View2, { style: styles.badge, accessibilityLabel: `${count} unread mentions` }, /* @__PURE__ */ React.createElement(Text2, { style: styles.badgeText }, formatCount(count)));
}
function EntryRowView({ row, view, styles, onOpen, onMenu }) {
  const { alerting, selected, alert } = row;
  return /* @__PURE__ */ React.createElement(View2, { style: styles.rowWrap }, alerting ? /* @__PURE__ */ React.createElement(View2, { style: styles.unreadPill }) : null, /* @__PURE__ */ React.createElement(
    Pressable2,
    {
      onPress: onOpen,
      onLongPress: onMenu,
      accessibilityLabel: view.name,
      style: ({ pressed }) => [styles.row, pressed && styles.rowPressed, selected && styles.rowSelected]
    },
    /* @__PURE__ */ React.createElement(Text2, { style: styles.glyph }, view.glyph),
    /* @__PURE__ */ React.createElement(Text2, { numberOfLines: 1, style: [styles.rowName, alerting && styles.textUnread, view.missing && styles.missing] }, view.name),
    alert.mentions > 0 ? /* @__PURE__ */ React.createElement(Badge, { count: alert.mentions, styles }) : null
  ));
}
function HeaderRowView({ row, divider, styles, onToggle, onMenu, onAdd }) {
  const { category, summary } = row;
  const showAlert = category.collapsed && hasAlert(summary);
  return /* @__PURE__ */ React.createElement(Pressable2, { onPress: onToggle, onLongPress: onMenu, style: [styles.catRow, divider && styles.catRowDivider] }, /* @__PURE__ */ React.createElement(Text2, { numberOfLines: 1, style: [styles.catName, showAlert && styles.catNameAlerting] }, category.name), /* @__PURE__ */ React.createElement(Text2, { style: styles.chevron }, category.collapsed ? "\u25B8" : "\u25BE"), showAlert ? summary.mentions > 0 ? /* @__PURE__ */ React.createElement(Badge, { count: summary.mentions, styles }) : /* @__PURE__ */ React.createElement(View2, { style: styles.dot }) : null, /* @__PURE__ */ React.createElement(View2, { style: styles.spacer }), /* @__PURE__ */ React.createElement(Pressable2, { onPress: onAdd, hitSlop: 12, accessibilityLabel: `Add channel to ${category.name}` }, /* @__PURE__ */ React.createElement(Text2, { style: styles.iconButtonText }, "+")));
}
function LoadedScreen({ rt }) {
  const styles = useStyles();
  const store = rt.store;
  const navigation = NavigationNative?.useNavigation?.();
  const state = useExternalStore(store.subscribe, store.getState);
  const version = useStoreVersion(rt.watchedStores);
  const selectedId = rt.selectedChannelId();
  const [dialog, setDialog] = React.useState(null);
  const rows = React.useMemo(
    () => buildRows(state, {
      summarize: rt.resolver.summarizeAlerts,
      entryAlert: rt.resolver.entryAlert,
      entryChannelId: rt.resolver.entryChannelId,
      selectedChannelId: selectedId
    }),
    // `version` changes whenever unread/mention/selection stores change.
    [rt, state, version, selectedId]
  );
  const openEntry = (entry) => {
    dismissScreens(navigation);
    setTimeout(() => rt.openEntry(entry), 250);
  };
  const promptNewCategory = (then) => setDialog({
    type: "name",
    title: "Create Category",
    label: "Category name",
    initial: "",
    confirm: "Create Category",
    onSubmit: (name) => {
      const category = store.createCategory(name);
      if (category)
        then?.(category);
    }
  });
  const confirmDelete = (category) => RN.Alert.alert(
    "Delete category",
    `"${category.name}" will be removed. Its ${category.items.length} favorite(s) move to the top level.`,
    [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => store.deleteCategory(category.id) }
    ]
  );
  const showHeaderMenu = () => setDialog({
    type: "menu",
    title: "Favorites",
    actions: [
      { label: "Add to Favorites", onPress: () => setDialog({ type: "picker", categoryId: null }) },
      { label: "Create Category", onPress: () => promptNewCategory() },
      { label: "Collapse All Categories", disabled: state.categories.length === 0, onPress: () => store.setAllCollapsed(true) },
      { label: "Expand All Categories", disabled: state.categories.length === 0, onPress: () => store.setAllCollapsed(false) }
    ]
  });
  const showEntryMenu = (row) => {
    const moveActions = [
      { label: "Uncategorized", disabled: row.categoryId === null, onPress: () => store.moveEntry(row.key, null) },
      ...state.categories.map((c) => ({
        label: c.name,
        disabled: c.id === row.categoryId,
        onPress: () => store.moveEntry(row.key, c.id)
      })),
      { label: "New Category\u2026", onPress: () => promptNewCategory((c) => store.moveEntry(row.key, c.id)) }
    ];
    setDialog({
      type: "menu",
      title: describeEntry(row.entry, rt.stores).name,
      actions: [
        { label: "Open", onPress: () => openEntry(row.entry) },
        { label: "Move to Category\u2026", onPress: () => setDialog({ type: "menu", title: "Move to Category", actions: moveActions }) },
        { label: "Move Up", disabled: row.index === 0, onPress: () => store.shiftEntry(row.key, -1) },
        { label: "Move Down", disabled: row.index >= row.count - 1, onPress: () => store.shiftEntry(row.key, 1) },
        { label: "Remove from Favorites", destructive: true, onPress: () => store.removeEntry(row.key) }
      ]
    });
  };
  const showCategoryMenu = (row) => {
    const { category } = row;
    setDialog({
      type: "menu",
      title: category.name,
      actions: [
        {
          label: "Rename Category",
          onPress: () => setDialog({
            type: "name",
            title: "Rename Category",
            label: "Category name",
            initial: category.name,
            confirm: "Save",
            onSubmit: (name) => store.renameCategory(category.id, name)
          })
        },
        { label: "Add Channel to Category", onPress: () => setDialog({ type: "picker", categoryId: category.id }) },
        { label: category.collapsed ? "Expand Category" : "Collapse Category", onPress: () => store.toggleCategory(category.id) },
        { label: "Move Up", disabled: row.position === 0, onPress: () => store.shiftCategory(category.id, -1) },
        { label: "Move Down", disabled: row.position >= row.total - 1, onPress: () => store.shiftCategory(category.id, 1) },
        { label: "Delete Category", destructive: true, onPress: () => confirmDelete(category) }
      ]
    });
  };
  const renderItem = ({ item, index }) => {
    switch (item.type) {
      case "header":
        return /* @__PURE__ */ React.createElement(
          HeaderRowView,
          {
            row: item,
            divider: index > 0,
            styles,
            onToggle: () => store.toggleCategory(item.category.id),
            onMenu: () => showCategoryMenu(item),
            onAdd: () => setDialog({ type: "picker", categoryId: item.category.id })
          }
        );
      case "entry":
        return /* @__PURE__ */ React.createElement(
          EntryRowView,
          {
            row: item,
            view: describeEntry(item.entry, rt.stores),
            styles,
            onOpen: () => openEntry(item.entry),
            onMenu: () => showEntryMenu(item)
          }
        );
      default:
        return /* @__PURE__ */ React.createElement(View2, { style: styles.emptyBox }, /* @__PURE__ */ React.createElement(Text2, { style: styles.emptyTitle }, "No favorites yet"), /* @__PURE__ */ React.createElement(Text2, { style: styles.emptyText }, "Tap + to add a channel or create a category."));
    }
  };
  return /* @__PURE__ */ React.createElement(View2, { style: styles.screen }, /* @__PURE__ */ React.createElement(View2, { style: styles.header }, /* @__PURE__ */ React.createElement(View2, { style: styles.headerTitle }, /* @__PURE__ */ React.createElement(Text2, { style: styles.headerStar }, "\u2605"), /* @__PURE__ */ React.createElement(Text2, { style: styles.headerText }, "Favorites")), /* @__PURE__ */ React.createElement(Pressable2, { onPress: showHeaderMenu, style: styles.iconButton, accessibilityLabel: "Add to Favorites or create category" }, /* @__PURE__ */ React.createElement(Text2, { style: styles.iconButtonText }, "+"))), /* @__PURE__ */ React.createElement(
    FlatList2,
    {
      data: rows,
      extraData: `${version}:${selectedId ?? ""}`,
      keyExtractor: (r) => r.key,
      renderItem,
      keyboardShouldPersistTaps: "handled",
      contentContainerStyle: { paddingBottom: 24 }
    }
  ), /* @__PURE__ */ React.createElement(DialogHost, { dialog, onClose: () => setDialog(null), rt, styles }));
}
function FavoritesScreen() {
  const rt = useRuntimeReady();
  const styles = useStyles();
  if (!rt) {
    return /* @__PURE__ */ React.createElement(View2, { style: styles.screen }, /* @__PURE__ */ React.createElement(View2, { style: styles.emptyBox }, /* @__PURE__ */ React.createElement(Text2, { style: styles.emptyText }, "Loading favorites\u2026")));
  }
  return /* @__PURE__ */ React.createElement(LoadedScreen, { rt });
}

// index.ts
var uninstallEntryPoints = null;
var files_3_default = {
  onLoad() {
    const rt = startRuntime();
    uninstallEntryPoints = installEntryPoints(rt);
  },
  onUnload() {
    try {
      uninstallEntryPoints?.();
    } finally {
      uninstallEntryPoints = null;
      stopRuntime();
    }
  },
  settings: FavoritesScreen
};
