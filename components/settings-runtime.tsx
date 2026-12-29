"use client";

import { useEffect } from "react";\nimport { createClient } from "@/lib/supabase/client";

const KEY = "igm-settings-v1";
type Settings = {
  theme?: string; language?: string; textSize?: string; contrast?: string;
  reduceMotion?: boolean; compactLayout?: boolean; saveData?: boolean;
  mutedVideos?: boolean; videoAutoplay?: boolean; captions?: boolean;
  soundEffects?: boolean; currency?: string; dateFormat?: string; region?: string;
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
  root.dir = settings.language === "ar" ? "rtl" : "ltr";
}

function playNotificationTone() {\n  try {\n    const AudioContextClass = window.AudioContext;\n    if (!AudioContextClass) return;\n    const context = new AudioContextClass();\n    const oscillator = context.createOscillator();\n    const gain = context.createGain();\n    oscillator.type = "sine"; oscillator.frequency.value = 740;\n    gain.gain.setValueAtTime(0.0001, context.currentTime);\n    gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.012);\n    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.12);\n    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.13);\n    oscillator.onended = () => { void context.close(); };\n  } catch { /* Audio can be unavailable or blocked by the browser. */ }\n}\n\nfunction configureVideo(video: HTMLVideoElement, settings: Settings) {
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
      document.querySelectorAll("video").forEach(node => configureVideo(node as HTMLVideoElement, current));
    };
    apply();
    const observer = new MutationObserver(records => {
      if (!current.videoAutoplay && current.mutedVideos === undefined && !current.captions) return;
      for (const record of records) for (const node of Array.from(record.addedNodes)) {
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
          const notice = new Notification(String(n.title || "IGM update"), {body:String(n.body || "You have a new update on IGM.")});\n          if (p.soundEffects !== false) playNotificationTone();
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
      alive = false;\n      if (notificationChannel) void db.removeChannel(notificationChannel);\n      observer.disconnect();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("igm-settings-change", onSettings);
      media.removeEventListener?.("change", onSystemTheme);
    };
  }, []);
  return null;
}
