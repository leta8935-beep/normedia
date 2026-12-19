"use client";

import { useEffect, useState } from "react";
import { CheckIcon, PlusIcon } from "./icons";

export function SubscribeButton({ authorSlug }: { authorSlug: string }) {
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    setSubscribed(window.localStorage.getItem(`normedia:sub:${authorSlug}`) === "1");
  }, [authorSlug]);

  function toggle() {
    const next = !subscribed;
    setSubscribed(next);
    if (next) {
      window.localStorage.setItem(`normedia:sub:${authorSlug}`, "1");
    } else {
      window.localStorage.removeItem(`normedia:sub:${authorSlug}`);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={
        subscribed
          ? "inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/15"
          : "inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-ink-950 transition hover:bg-violet-100"
      }
    >
      {subscribed ? <CheckIcon className="h-3.5 w-3.5" /> : <PlusIcon className="h-3.5 w-3.5" />}
      {subscribed ? "Вы подписаны" : "Подписаться"}
    </button>
  );
}
