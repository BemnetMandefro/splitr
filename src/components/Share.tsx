"use client";

import { useState, useSyncExternalStore } from "react";
import { fromHash, toLink } from "@/lib/share";
import type { Group } from "@/lib/types";

type Props = { group: Group; save: (next: Group) => void };

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export default function Share({ group, save }: Props) {
  const [message, setMessage] = useState("");
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => "");
  const shared = fromHash(hash);

  async function copy() {
    try {
      await navigator.clipboard.writeText(toLink(group));
      setMessage("Link copied!");
    } catch {
      setMessage("Couldn't copy the link.");
    }
  }

  function load() {
    if (!shared || !confirm("Replace your current group with the shared one?")) {
      return;
    }
    save(shared);
    history.replaceState(null, "", "/");
    window.dispatchEvent(new Event("hashchange"));
  }

  return (
    <div className="space-y-2">
      {shared && (
        <button type="button" onClick={load}
          className="w-full rounded-lg border border-emerald-600 p-3">
          Load shared group
        </button>
      )}
      <button type="button" onClick={copy}
        className="w-full rounded-lg border p-3">
        Copy share link
      </button>
      <p role="status">{message}</p>
    </div>
  );
}