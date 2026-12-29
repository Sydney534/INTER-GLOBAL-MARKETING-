"use client";

import { useEffect } from "react";

const KEY = "igm-settings-v1";

function applySettings(raw: string | null) {
  let settings: Record<string, unknown> = {};
  try { settings = raw ? JSON.parse(raw) : {}; } catch { settings = {}; }
  const root = document.documentElement;
  const theme = settings.theme === "dark" ? "dark" : settings.theme === "light" ? "light" : (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.dataset.igmTheme = theme;
  root.dataset.igmTextSize = typeof settings.textSize === "string" ? settings.textSize : "default";
  root.dataset.igmContrast = settings.contrast === "high" ? "high" : "normal";
  root.dataset.igmReduceMotion = settings.reduceMotion === true ? "true" : "false";
  root.dataset.igmCompact = settings.compactLayout === true ? "true" : "false";
  root.dataset.igmSaveData = settings.saveData === true ? "true" : "false";
  root.dataset.igmMuted = settings.mutedVideos === false ? "false" : "true";
  root.dataset.igmCaptions = settings.captions === false ? "false" : "true";
  root.lang = typeof settings.language === "string" ? settings.language : "en";
  root.dataset.igmCurrency = typeof settings.currency === "string" ? settings.currency : "NGN";
  root.dataset.igmDateFormat = typeof settings.dateFormat === "string" ? settings.dateFormat : "DD/MM/YYYY";
}

export default function SettingsRuntime() {
  useEffect(() => {
    applySettings(localStorage.getItem(KEY));
    const onStorage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) applySettings(event.newValue); };
    const onSettings = () => applySettings(localStorage.getItem(KEY));
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemTheme = () => {
      try { const p = JSON.parse(localStorage.getItem(KEY) || "{}"); if (!p.theme || p.theme === "system") applySettings(localStorage.getItem(KEY)); } catch { applySettings(null); }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("igm-settings-change", onSettings);
    media.addEventListener?.("change", onSystemTheme);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("igm-settings-change", onSettings);
      media.removeEventListener?.("change", onSystemTheme);
    };
  }, []);
  return null;
}
