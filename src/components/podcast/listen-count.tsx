"use client";

import { useEffect, useSyncExternalStore } from "react";
import { formatListens, listenStore, loadListenCounts } from "@/lib/podcast/listens";

/**
 * "· 12 lượt nghe", appended to an episode's meta line. Renders nothing until
 * the count has loaded, and nothing at all if Supabase cannot be reached.
 */
export function ListenCount({ slug, separator = " · " }: { slug: string; separator?: string }) {
  const count = useSyncExternalStore(
    listenStore.subscribe,
    () => listenStore.get(slug),
    () => null,
  );
  useEffect(loadListenCounts, []);
  if (count === null) return null;
  return (
    <span className="animate-in fade-in duration-500 motion-reduce:animate-none">
      {separator}
      {formatListens(count)}
    </span>
  );
}
