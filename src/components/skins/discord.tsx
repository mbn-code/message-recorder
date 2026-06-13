"use client";

import React from "react";
import { motion } from "framer-motion";
import { STATUS_BAR_HEIGHT } from "@/constants/device";
import { Avatar, linkify } from "./shared";
import {
  HeaderProps,
  BubbleProps,
  InputBarProps,
  TypingIndicatorProps,
  SeparatorProps,
  SkinDefinition,
} from "./types";

/* ------------------------------------------------------------------ */
/* Discord mobile — dark appearance                                    */
/* ------------------------------------------------------------------ */

// Discord's default "Dark" theme (what most users — and recordings — run).
// The message area background (#313338) is set in constants/skins.ts.
const BG = "#2B2D31"; // header + composer chrome
const SURFACE = "#383A40"; // input pill + circular buttons
const DIVIDER = "#3F4147";
const TEXT = "#DBDEE1";
const HEADER_TEXT = "#F2F3F5";
const META = "#949BA4";
const BLURPLE = "#5865F2";
const NAV_HEIGHT = 50;
// Prefer the real gg sans if a viewer happens to have it; otherwise the
// self-hosted Inter (see globals.css) stands in — far closer than SF Pro.
const FONT =
  '"gg sans", "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif';

function Header({ contact }: HeaderProps) {
  return (
    <div
      data-testid="discord-header"
      className="absolute top-0 left-0 right-0 z-[60] flex items-end"
      style={{
        height: STATUS_BAR_HEIGHT + NAV_HEIGHT,
        backgroundColor: BG,
        borderBottom: `1px solid ${DIVIDER}`,
        fontFamily: FONT,
      }}
    >
      <div
        className="relative w-full flex items-center"
        style={{ height: NAV_HEIGHT, padding: "0 16px 8px 12px" }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M15.5 3.5 7 12l8.5 8.5"
            stroke={HEADER_TEXT}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="relative ml-3">
          <Avatar contact={contact} size={32} fallback="silhouette" />
          <div
            className="absolute rounded-full"
            style={{
              width: 12,
              height: 12,
              right: -2,
              bottom: -2,
              backgroundColor: "#23A55A",
              border: `3px solid ${BG}`,
            }}
          />
        </div>
        <div
          className="flex items-center ml-2.5 flex-1 min-w-0"
          style={{ gap: 4 }}
        >
          <span
            className="truncate"
            style={{ fontSize: 17, fontWeight: 600, color: HEADER_TEXT }}
          >
            {contact.name}
          </span>
          <svg width="9" height="14" viewBox="0 0 7 10" fill="none" aria-hidden>
            <path
              d="M1 1l4 4-4 4"
              stroke={META}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="flex items-center" style={{ gap: 22 }}>
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill={HEADER_TEXT}
            aria-hidden
          >
            <path d="M5.8 2.4 7.7 1.2a1.9 1.9 0 0 1 2.6.5 13.6 13.6 0 0 1 2.4 4.7 2 2 0 0 1-.5 1.8l-.9 1a.7.7 0 0 0-.1.7 10 10 0 0 0 4.3 4.3.7.7 0 0 0 .7-.1l1-.9a2 2 0 0 1 1.8-.5 13.6 13.6 0 0 1 4.7 2.4 1.9 1.9 0 0 1 .5 2.6l-1.2 1.9a2.9 2.9 0 0 1-2.9 1.3C14.3 19.9 4.1 9.7 3.1 3.9a2.9 2.9 0 0 1 2.7-1.5Z" />
          </svg>
          <svg
            width="26"
            height="17"
            viewBox="0 0 28 18"
            fill={HEADER_TEXT}
            aria-hidden
          >
            <rect x="0" y="0" width="19.5" height="18" rx="5" />
            <path d="M21.5 6.2 26 3a1.2 1.2 0 0 1 2 1v10a1.2 1.2 0 0 1-2 1l-4.5-3.2V6.2Z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function DaySeparator({ label }: SeparatorProps) {
  const date = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return (
    <div
      className="w-full flex items-center"
      style={{ padding: "14px 16px 6px", gap: 8, fontFamily: FONT }}
    >
      <div className="flex-1" style={{ height: 1, backgroundColor: DIVIDER }} />
      <span style={{ fontSize: 11, fontWeight: 600, color: META }}>
        {label ?? date}
      </span>
      <div className="flex-1" style={{ height: 1, backgroundColor: DIVIDER }} />
    </div>
  );
}

function Bubble({ message, contact, self, isMe, first }: BubbleProps) {
  const author = isMe ? self.name : contact.name;
  const time = new Date(message.timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.12 }}
      className="flex w-full"
      style={{
        padding: first ? "8px 14px 0" : "1px 14px 0",
        gap: 12,
        fontFamily: FONT,
      }}
    >
      {first ? (
        <div className="shrink-0" style={{ width: 38 }}>
          <Avatar
            contact={isMe ? self : contact}
            size={38}
            fallback="silhouette"
          />
        </div>
      ) : (
        <div className="shrink-0" style={{ width: 38 }} />
      )}
      <div className="flex flex-col min-w-0 flex-1">
        {first && (
          <div className="flex items-baseline" style={{ gap: 8 }}>
            <span
              style={{ fontSize: 15.5, fontWeight: 600, color: HEADER_TEXT }}
            >
              {author}
            </span>
            <span style={{ fontSize: 11.5, color: META }}>Today at {time}</span>
          </div>
        )}
        <p
          data-testid={isMe ? "bubble-me" : "bubble-them"}
          style={{
            fontSize: 15.5,
            lineHeight: "21px",
            color: TEXT,
            wordBreak: "break-word",
          }}
        >
          {linkify(message.content, "text-[#00A8FC] hover:underline")}
        </p>
      </div>
    </motion.div>
  );
}

function TypingIndicator({ contact }: TypingIndicatorProps) {
  return (
    <div
      className="flex w-full items-center"
      style={{ padding: "10px 16px 0", gap: 8, fontFamily: FONT }}
    >
      <div className="flex items-center" style={{ gap: 3 }}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="imsg-typing-dot rounded-full"
            style={{
              width: 6,
              height: 6,
              backgroundColor: META,
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
      <span style={{ fontSize: 13, color: TEXT }}>
        <span style={{ fontWeight: 600 }}>{contact.name}</span> is typing…
      </span>
    </div>
  );
}

function InputBar({ typedValue, isMeTyping, contact }: InputBarProps) {
  const hasText = typedValue.length > 0;
  return (
    <div
      data-testid="discord-input"
      className="w-full flex items-center"
      style={{
        gap: 10,
        padding: "8px 12px 10px",
        backgroundColor: BG,
        fontFamily: FONT,
      }}
    >
      <div
        className="rounded-full flex items-center justify-center shrink-0"
        style={{ width: 40, height: 40, backgroundColor: SURFACE }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          <path
            d="M9 1.5v15M1.5 9h15"
            stroke={META}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div
        className="flex-1 flex items-center"
        style={{
          minHeight: 40,
          borderRadius: 20,
          backgroundColor: SURFACE,
          padding: "8px 12px 8px 14px",
        }}
      >
        <div
          className="flex-1 flex items-center overflow-hidden"
          style={{ minHeight: 21 }}
        >
          {hasText || isMeTyping ? (
            <span
              className="whitespace-pre"
              style={{ fontSize: 15.5, lineHeight: "21px", color: TEXT }}
            >
              {typedValue}
              <span
                className="imsg-caret"
                style={{ backgroundColor: "#FFFFFF" }}
              />
            </span>
          ) : (
            <span style={{ fontSize: 15.5, color: "#6D6F78" }}>
              Message @{contact.name}
            </span>
          )}
        </div>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="10" stroke={META} strokeWidth="1.8" />
          <circle cx="8.5" cy="10" r="1.3" fill={META} />
          <circle cx="15.5" cy="10" r="1.3" fill={META} />
          <path
            d="M7.5 14a5.2 5.2 0 0 0 9 0"
            stroke={META}
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
      {hasText ? (
        <div
          data-testid="discord-send"
          className="rounded-full flex items-center justify-center shrink-0"
          style={{ width: 40, height: 40, backgroundColor: BLURPLE }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="#FFFFFF"
            aria-hidden
          >
            <path d="M2 2.5 22.4 11a1.1 1.1 0 0 1 0 2L2 21.5c-.85.35-1.7-.5-1.3-1.33L4.5 13 14 12 4.5 11 .7 3.83C.3 3 1.15 2.15 2 2.5Z" />
          </svg>
        </div>
      ) : (
        <div
          className="rounded-full flex items-center justify-center shrink-0"
          style={{ width: 40, height: 40, backgroundColor: SURFACE }}
        >
          <svg
            width="20"
            height="17"
            viewBox="0 0 26 22"
            fill="none"
            aria-hidden
          >
            <path
              d="M8.4 3.4 9.6 1.6A1.4 1.4 0 0 1 10.8 1h4.4c.47 0 .9.23 1.17.6l1.23 1.8H21a4 4 0 0 1 4 4V17a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V7.4a4 4 0 0 1 4-4h3.4Z"
              stroke={META}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="13" cy="11.8" r="4.6" stroke={META} strokeWidth="1.8" />
          </svg>
        </div>
      )}
    </div>
  );
}

export const discordSkin: SkinDefinition = {
  appFont: FONT,
  headerHeight: STATUS_BAR_HEIGHT + NAV_HEIGHT,
  inputBarBackground: BG,
  Header,
  Bubble,
  InputBar,
  TypingIndicator,
  DaySeparator,
  keyboard: { returnLabel: "return" },
};
