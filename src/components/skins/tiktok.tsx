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
/* TikTok DM — light appearance                                        */
/* ------------------------------------------------------------------ */

const RED = "#FE2C55";
const TEXT = "#161823";
const RECEIVED_GRAY = "#F1F1F2";
const META = "rgba(22,24,35,0.5)";
const NAV_HEIGHT = 48;
const AVATAR_COLUMN = 48; // 40px avatar + 8px gap

function Header({ contact }: HeaderProps) {
  return (
    <div
      data-testid="tiktok-header"
      className="absolute top-0 left-0 right-0 z-[60] flex items-end"
      style={{
        height: STATUS_BAR_HEIGHT + NAV_HEIGHT,
        backgroundColor: "#FFFFFF",
        borderBottom: "0.5px solid rgba(22,24,35,0.12)",
      }}
    >
      <div
        className="relative w-full flex items-center justify-center"
        style={{ height: NAV_HEIGHT }}
      >
        <div className="absolute left-3 p-1">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
          >
            <path
              d="M15.5 3.5 7 12l8.5 8.5"
              stroke={TEXT}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="flex items-center" style={{ gap: 8 }}>
          <Avatar contact={contact} size={28} fallback="silhouette" />
          <span style={{ fontSize: 16, fontWeight: 600, color: TEXT }}>
            {contact.name}
          </span>
        </div>
        <div className="absolute right-3 p-1">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill={TEXT}
            aria-hidden
          >
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function DaySeparator({ label }: SeparatorProps) {
  return (
    <div
      className="w-full flex justify-center"
      style={{ paddingTop: 16, paddingBottom: 8 }}
    >
      <span style={{ fontSize: 12, color: META }}>{label ?? "Today"}</span>
    </div>
  );
}

function Bubble({ message, contact, isMe, first, last }: BubbleProps) {
  // TikTok keeps every bubble uniformly rounded — no iMessage-style grouped
  // corner sharpening.
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14 }}
      className={`flex w-full items-end ${isMe ? "justify-end" : "justify-start"}`}
      style={{ paddingLeft: 12, paddingRight: 12, marginTop: first ? 10 : 3 }}
    >
      {!isMe && (
        <div className="shrink-0" style={{ width: AVATAR_COLUMN }}>
          {last && <Avatar contact={contact} size={40} fallback="silhouette" />}
        </div>
      )}
      <div
        data-testid={isMe ? "bubble-me" : "bubble-them"}
        style={{
          maxWidth: 244,
          backgroundColor: isMe ? RED : RECEIVED_GRAY,
          color: isMe ? "#FFFFFF" : TEXT,
          borderRadius: 18,
          padding: "9px 12px",
          fontSize: 15,
          lineHeight: "19px",
          wordBreak: "break-word",
        }}
      >
        {linkify(
          message.content,
          isMe ? "text-white underline" : "text-[#2F5BD3] underline",
        )}
      </div>
    </motion.div>
  );
}

function TypingIndicator({ contact }: TypingIndicatorProps) {
  return (
    <div
      className="flex w-full justify-start"
      style={{ paddingLeft: 12, marginTop: 10 }}
    >
      <div className="shrink-0" style={{ width: AVATAR_COLUMN }}>
        <Avatar contact={contact} size={40} fallback="silhouette" />
      </div>
      <div
        className="flex items-center"
        style={{
          backgroundColor: RECEIVED_GRAY,
          borderRadius: 18,
          padding: "12px 14px",
          gap: 4,
        }}
      >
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
    </div>
  );
}

function InputBar({ typedValue, isMeTyping }: InputBarProps) {
  const hasText = typedValue.length > 0;
  return (
    <div
      data-testid="tiktok-input"
      className="w-full flex items-center"
      style={{ gap: 12, padding: "8px 14px 10px", backgroundColor: "#FFFFFF" }}
    >
      <div
        className="flex-1 flex items-center"
        style={{
          minHeight: 40,
          borderRadius: 10,
          backgroundColor: RECEIVED_GRAY,
          padding: "8px 10px 8px 14px",
        }}
      >
        <div
          className="flex-1 flex items-center overflow-hidden"
          style={{ minHeight: 19 }}
        >
          {hasText || isMeTyping ? (
            <span
              className="whitespace-pre"
              style={{ fontSize: 15, lineHeight: "19px", color: TEXT }}
            >
              {typedValue}
              <span className="imsg-caret" style={{ backgroundColor: RED }} />
            </span>
          ) : (
            <span style={{ fontSize: 15, color: "rgba(22,24,35,0.34)" }}>
              Send a message…
            </span>
          )}
        </div>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="rgba(22,24,35,0.5)"
            strokeWidth="1.8"
          />
          <circle cx="8.5" cy="10" r="1.3" fill="rgba(22,24,35,0.5)" />
          <circle cx="15.5" cy="10" r="1.3" fill="rgba(22,24,35,0.5)" />
          <path
            d="M7.5 14a5.2 5.2 0 0 0 9 0"
            stroke="rgba(22,24,35,0.5)"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
      {hasText ? (
        <svg
          data-testid="tiktok-send"
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill={RED}
          aria-hidden
        >
          <path d="M2 2.5 22.4 11a1.1 1.1 0 0 1 0 2L2 21.5c-.85.35-1.7-.5-1.3-1.33L4.5 13 14 12 4.5 11 .7 3.83C.3 3 1.15 2.15 2 2.5Z" />
        </svg>
      ) : (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="10" stroke={TEXT} strokeWidth="1.8" />
          <path
            d="M12 7.5v9M7.5 12h9"
            stroke={TEXT}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}

export const tiktokSkin: SkinDefinition = {
  appFont:
    '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
  headerHeight: STATUS_BAR_HEIGHT + NAV_HEIGHT,
  inputBarBackground: "#FFFFFF",
  Header,
  Bubble,
  InputBar,
  TypingIndicator,
  DaySeparator,
  keyboard: { returnLabel: "send", returnAccent: RED },
};
