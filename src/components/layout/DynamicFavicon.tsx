"use client";

import { useEffect } from "react";

const FAVICON_ACTIVE = "/fav_01.svg";
const FAVICON_INACTIVE = "/fav_02.svg";

function setFavicon(href: string) {
  if (typeof document === "undefined") return;

  // Remove ícones padrão/conflitantes (ico, apple-touch, etc.)
  document
    .querySelectorAll<HTMLLinkElement>(
      "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']",
    )
    .forEach((el) => {
      const current = el.getAttribute("href") ?? "";
      if (
        current.includes("favicon.ico") ||
        current.includes("icon.svg") ||
        current.includes("apple-icon") ||
        el.rel === "apple-touch-icon" ||
        el.rel === "shortcut icon"
      ) {
        el.remove();
      }
    });

  let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }

  if (link.getAttribute("href") === href) return;
  link.type = "image/svg+xml";
  link.setAttribute("href", href);
}

export function DynamicFavicon() {
  useEffect(() => {
    const syncFromVisibility = () => {
      setFavicon(
        document.visibilityState === "visible"
          ? FAVICON_ACTIVE
          : FAVICON_INACTIVE,
      );
    };

    const onFocus = () => setFavicon(FAVICON_ACTIVE);
    const onBlur = () => setFavicon(FAVICON_INACTIVE);

    syncFromVisibility();
    document.addEventListener("visibilitychange", syncFromVisibility);
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);

    return () => {
      document.removeEventListener("visibilitychange", syncFromVisibility);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return null;
}
