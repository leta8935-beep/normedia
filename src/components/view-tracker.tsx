"use client";

import { useEffect } from "react";

export function ViewTracker({ videoId }: { videoId: number }) {
  useEffect(() => {
    let cancelled = false;
    const key = `normedia:viewed:${videoId}`;
    if (window.localStorage.getItem(key)) return;

    window.localStorage.setItem(key, "1");
    fetch(`/api/videos/${videoId}/view`, { method: "POST" })
      .then(() => {
        if (cancelled) return;
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [videoId]);

  return null;
}
