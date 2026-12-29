"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { translateIGMText } from "@/lib/igm-i18n";

const KEY = "igm-settings-v1";
type Settings = {
  theme?: string; language?: string; textSize?: string; contrast?: string;
  reduceMotion?: boolean; compactLayout?: boolean; saveData?: boolean;
  mutedVideos?: boolean; videoAutoplay?: boolean; captions?: boolean;
  soundEffects?: boolean; currency?: string; dateFormat?: string; region?: string;
  pushNotifications?: boolean; messageNotifications?: boolean; bookingNotifications?: boolean;
  marketingNotifications?: boolean;
};

function readSettings(): Settings {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}") as Settings; }
  catch { return {}; }
}

function applySettings(settings: Settings) {
  const root = document.documentElement;
  const theme = settings.theme === "dark" ? "dark" : settings.theme === "light" ? "light" :
    (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.dataset.igmTheme = theme;
  root.dataset.igmTextSize = settings.textSize === "large" || settings.textSize === "larger" || settings.textSize === "extra-large" ? "large" : "medium";
  if (settings.textSize === "larger" || settings.textSize === "extra-large") root.dataset.igmTextSize = "extra-large";
  root.dataset.igmContrast = settings.contrast === "high" ? "high" : "standard";
  root.dataset.igmReduceMotion = settings.reduceMotion ? "true" : "false";
  root.dataset.igmCompact = settings.compactLayout ? "true" : "false";
  root.dataset.igmSaveData = settings.saveData ? "true" : "false";
  root.dataset.igmMuted = settings.mutedVideos === false ? "false" : "true";
  root.dataset.igmAutoplay = settings.videoAutoplay ? "true" : "false";
  root.dataset.igmCaptions = settings.captions === false ? "false" : "true";
  root.dataset.igmSound = settings.soundEffects === false ? "false" : "true";
  root.dataset.igmCurrency = settings.currency || "NGN";
  root.dataset.igmDateFormat = settings.dateFormat || "DD/MM/YYYY";
  root.dataset.igmRegion = settings.region || "NG";
  root.lang = settings.language || "en";
  // Keep the application grid and navigation direction stable; Arabic text itself
  // uses Unicode bidi handling and RTL input direction in the global stylesheet.
  root.dir = "ltr";
}


const translatedNodes = new WeakMap<Text, string>();
const translatedAttributes = new WeakMap<Element, Map<string, string>>();
function translateInterface(language: string, root: ParentNode = document) {
  if (language === "en") {
    // Text nodes retain their original source so switching back to English is lossless.
  }
  const walker = document.createTreeWalker(root as Node, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node as Text;
    const parent = textNode.parentElement;
    if (!parent || parent.closest("script,style,textarea,input,[contenteditable='true'],[data-igm-user-content],article")) continue;
    const original = translatedNodes.get(textNode) ?? textNode.nodeValue ?? "";
    if (!translatedNodes.has(textNode)) translatedNodes.set(textNode, original);
    const next = language === "en" ? original : translateIGMText(language, original);
    if (textNode.nodeValue !== next) textNode.nodeValue = next;
  }
  const elements = root instanceof Element ? [root, ...Array.from(root.querySelectorAll("*"))] : Array.from((root as Document).querySelectorAll?.("*") ?? []);
  for (const element of elements) {
    if (element.closest("article,[data-igm-user-content]")) continue;
    const attrs = ["placeholder", "title", "aria-label"];
    let saved = translatedAttributes.get(element);
    if (!saved) { saved = new Map(); translatedAttributes.set(element, saved); }
    for (const attr of attrs) {
      const value = element.getAttribute(attr);
      if (value === null) continue;
      if (!saved.has(attr)) saved.set(attr, value);
      const original = saved.get(attr) || value;
      const next = language === "en" ? original : translateIGMText(language, original);
      if (value !== next) element.setAttribute(attr, next);
    }
  }
}

function playNotificationTone() {
  try {
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine"; oscillator.frequency.value = 740;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.12);
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.13);
    oscillator.onended = () => { void context.close(); };
  } catch { /* Audio can be unavailable or blocked by the browser. */ }
}

function configureVideo(video: HTMLVideoElement, settings: Settings) {
  const muted = settings.mutedVideos !== false;
  video.defaultMuted = muted;
  video.muted = muted;
  video.playsInline = true;
  if (settings.captions !== false) {
    const tracks = Array.from(video.textTracks || []);
    for (const track of tracks) if (track.kind === "captions" || track.kind === "subtitles") track.mode = "showing";
  }
  if (settings.videoAutoplay) {
    video.autoplay = true;
    video.setAttribute("autoplay", "");
    video.dataset.igmAutoplayManaged = "true";
    if (settings.saveData) video.preload = "none";
    void video.play().catch(() => { /* Browser policy or unavailable media can block autoplay. */ });
  } else if (video.dataset.igmAutoplayManaged === "true") {
    video.autoplay = false;
    video.removeAttribute("autoplay");
    delete video.dataset.igmAutoplayManaged;
  }
  if (settings.saveData) video.preload = "none";
}

export default function SettingsRuntime() {
  useEffect(() => {
    let current = readSettings();
    const apply = () => {
      current = readSettings();
      applySettings(current);
      translateInterface(current.language || "en");
      document.querySelectorAll("video").forEach(node => configureVideo(node as HTMLVideoElement, current));
    };
    apply();
    const observer = new MutationObserver(records => {
      if (!current.videoAutoplay && current.mutedVideos === undefined && !current.captions) return;
      for (const record of records) for (const node of Array.from(record.addedNodes)) {
        if (node instanceof HTMLElement || node instanceof DocumentFragment) translateInterface(current.language || "en", node);
        if (node instanceof HTMLVideoElement) configureVideo(node, current);
        if (node instanceof HTMLElement) node.querySelectorAll("video").forEach(video => configureVideo(video, current));
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    let notificationChannel: any = null;
    let alive = true;
    const db:any = createClient();
    void db.auth.getUser().then(({data}:any) => {
      if (!alive || !data?.user) return;
      notificationChannel = db.channel("igm-browser-notifications-" + data.user.id)
        .on("postgres_changes", {event:"INSERT",schema:"public",table:"notifications",filter:"user_id=eq."+data.user.id}, (payload:any) => {
          const p = readSettings();
          if (!p.pushNotifications || !("Notification" in window) || Notification.permission !== "granted") return;
          const n = payload.new || {};
          const type = String(n.notification_type || "").toLowerCase();
          if (/message|chat/.test(type) && p.messageNotifications === false) return;
          if (/booking|service/.test(type) && p.bookingNotifications === false) return;
          if (/market|promotion|campaign|product_news/.test(type) && p.marketingNotifications !== true) return;
          const notice = new Notification(String(n.title || "IGM update"), {body:String(n.body || "You have a new update on IGM.")});
          if (p.soundEffects !== false) playNotificationTone();
          notice.onclick = () => { window.focus(); if (n.target_url) window.location.assign(String(n.target_url)); notice.close(); };
        }).subscribe();
    });
    const onStorage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) apply(); };
    const onSettings = () => apply();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemTheme = () => { if (current.theme === "system" || !current.theme) apply(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("igm-settings-change", onSettings);
    media.addEventListener?.("change", onSystemTheme);
    return () => {
      alive = false;
      if (notificationChannel) void db.removeChannel(notificationChannel);
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("igm-settings-change", onSettings);
      media.removeEventListener?.("change", onSystemTheme);
    };
  }, []);
  return null;
}
