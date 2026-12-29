"use client";

import { useEffect } from "react";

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
    if (settings.saveData || settings.imageQuality === "low") return;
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
    const onStorage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) apply(); };
    const onSettings = () => apply();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemTheme = () => { if (current.theme === "system" || !current.theme) apply(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("igm-settings-change", onSettings);
    media.addEventListener?.("change", onSystemTheme);
    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("igm-settings-change", onSettings);
      media.removeEventListener?.("change", onSystemTheme);
    };
  }, []);
  return null;
}
