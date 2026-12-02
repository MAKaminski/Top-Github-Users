"use client";

import { useEffect } from "react";

const PROD_HOSTS = ["top-github-users-amber.vercel.app"];
const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || "";

function readInternalFlag(): string | null {
  try {
    const param = new URLSearchParams(window.location.search).get("ph_internal");
    if (param === "1") window.localStorage.setItem("ph_internal", "1");
    else if (param === "0") window.localStorage.removeItem("ph_internal");
    return window.localStorage.getItem("ph_internal");
  } catch {
    return null;
  }
}

/** Pageview analytics for production only. Renders nothing. */
export function PostHogInit() {
  useEffect(() => {
    if (!POSTHOG_KEY) return;
    if (!PROD_HOSTS.includes(window.location.hostname)) return;
    const flag = readInternalFlag();
    const start = () => {
      import("posthog-js").then(({ default: posthog }) => {
        posthog.init(POSTHOG_KEY, {
          api_host: "/ingest",
          ui_host: "https://us.posthog.com",
          capture_pageview: "history_change",
          capture_pageleave: true,
          autocapture: false,
          disable_session_recording: true,
          disable_surveys: true,
          capture_performance: false,
          opt_out_useragent_filter: true,
          persistence: "localStorage+cookie",
        });
        posthog.register({ is_internal: flag === "1", site: "top-github-users" });
      });
    };
    if ("requestIdleCallback" in window) window.requestIdleCallback(start);
    else setTimeout(start, 1);
  }, []);
  return null;
}
