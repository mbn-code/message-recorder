"use client";

import React from "react";
import { ContactInfo } from "@/types";
import { SF_FONT_STACK } from "@/constants/device";

/**
 * Contact avatar. Renders the photo when one is set, otherwise falls back
 * to the platform placeholder: iOS's grey gradient monogram or the
 * person-silhouette used by Instagram-style apps.
 */
export function Avatar({
  contact,
  size,
  fallback = "monogram",
}: {
  contact: ContactInfo;
  size: number;
  fallback?: "monogram" | "silhouette";
}) {
  if (contact.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={contact.avatarUrl}
        alt=""
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }

  if (fallback === "silhouette") {
    return (
      <div
        className="rounded-full shrink-0 overflow-hidden flex items-end justify-center"
        style={{ width: size, height: size, backgroundColor: "#C7C7CC" }}
      >
        <svg
          width={size * 0.78}
          height={size * 0.78}
          viewBox="0 0 24 24"
          fill="#FFFFFF"
        >
          <circle cx="12" cy="8.2" r="4.4" />
          <path d="M12 14.2c-4.8 0-8.4 2.6-8.4 6.4V24h16.8v-3.4c0-3.8-3.6-6.4-8.4-6.4Z" />
        </svg>
      </div>
    );
  }

  const initials = contact.name
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Unknown numbers (no letters to monogram) get the iOS person silhouette
  if (!/[A-Z]/.test(initials)) {
    return (
      <div
        className="rounded-full shrink-0 overflow-hidden flex items-end justify-center"
        style={{
          width: size,
          height: size,
          background: "linear-gradient(180deg, #A9B0BA 0%, #8B93A1 100%)",
        }}
      >
        <svg
          width={size * 0.78}
          height={size * 0.78}
          viewBox="0 0 24 24"
          fill="#FFFFFF"
        >
          <circle cx="12" cy="8.2" r="4.4" />
          <path d="M12 14.2c-4.8 0-8.4 2.6-8.4 6.4V24h16.8v-3.4c0-3.8-3.6-6.4-8.4-6.4Z" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="rounded-full shrink-0 flex items-center justify-center"
      style={{
        width: size,
        height: size,
        background: "linear-gradient(180deg, #A9B0BA 0%, #8B93A1 100%)",
      }}
    >
      <span
        style={{
          color: "#FFFFFF",
          fontSize: size * 0.42,
          fontWeight: 500,
          fontFamily: SF_FONT_STACK,
          letterSpacing: "0.5px",
        }}
      >
        {initials}
      </span>
    </div>
  );
}

/** Linkify URLs the way chat apps render them */
export function linkify(content: string, linkClassName: string) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return content.split(urlRegex).map((part, i) => {
    if (part.match(urlRegex)) {
      return (
        <span key={i} className={linkClassName}>
          {part}
        </span>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

/** "9:41 PM"-style clock string used by receipts and separators */
export function clockNow(): string {
  return new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** A message that is nothing but a single URL — iMessage turns these into a
 *  rich link-preview card rather than underlined text in a bubble. */
export function isBareUrl(content: string): boolean {
  return /^https?:\/\/\S+$/.test(content.trim());
}

/** Grapheme count if the message is only 1–3 emoji (else 0). iMessage renders
 *  such messages large and bubble-less. */
export function emojiOnlyCount(content: string): number {
  const s = content.replace(/\s+/g, "");
  if (!s) return 0;
  if (!/\p{Extended_Pictographic}/u.test(s)) return 0;
  // any real letter, digit or ASCII punctuation means it's text, not pure emoji
  if (/[\p{L}\p{N}!?.,'"@#%&/]/u.test(s)) return 0;
  try {
    const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
    return [...seg.segment(s)].length;
  } catch {
    return Array.from(s).length;
  }
}

/** Best-effort host + humanized title from a URL, for link-preview cards. */
export function linkMeta(url: string): { host: string; title: string } {
  let host = url;
  try {
    host = new URL(url.trim()).hostname.replace(/^www\./, "");
  } catch {
    host = url.replace(/^https?:\/\//, "").split("/")[0];
  }
  const label = host.split(".")[0] || host;
  const title = label
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
  return { host, title: title || host };
}
