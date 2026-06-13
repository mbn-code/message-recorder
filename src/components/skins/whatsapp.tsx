"use client";

import React from "react";
import { motion } from "framer-motion";
import { STATUS_BAR_HEIGHT } from "@/constants/device";
import { Avatar, linkify } from "./shared";
import {
  HeaderProps,
  BubbleProps,
  InputBarProps,
  SeparatorProps,
  SkinDefinition,
} from "./types";

/* ------------------------------------------------------------------ */
/* WhatsApp iOS — light appearance                                     */
/* ------------------------------------------------------------------ */

const GREEN = "#1DAA61";
const TEXT = "#111B21";
const META_GRAY = "#667781";
const TICK_BLUE = "#53BDEB";
const SENT_BG = "#D9FDD3";
const NAV_HEIGHT = 60;

const BackChevron = () => (
  <svg width="12" height="21" viewBox="0 0 13 22" fill="none" aria-hidden>
    <path
      d="M11.5 1.5 2 11l9.5 9.5"
      stroke={GREEN}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const VideoCallIcon = () => (
  <svg width="27" height="18" viewBox="0 0 28 18" fill="none" aria-hidden>
    <rect
      x="1"
      y="1"
      width="17.5"
      height="16"
      rx="4"
      stroke={GREEN}
      strokeWidth="1.8"
    />
    <path
      d="M22.4 6 26 3.4c.45-.33 1-.01 1 .55v10.1c0 .56-.55.88-1 .55L22.4 12V6Z"
      stroke={GREEN}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

const PhoneCallIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M5.1 3.2 7 1.9a1.7 1.7 0 0 1 2.3.4 12.4 12.4 0 0 1 2.5 4.6 1.8 1.8 0 0 1-.4 1.6l-1 1.1a.6.6 0 0 0-.1.6 9.4 9.4 0 0 0 4.5 4.5.6.6 0 0 0 .6-.1l1.1-1a1.8 1.8 0 0 1 1.6-.4 12.4 12.4 0 0 1 4.6 2.5 1.7 1.7 0 0 1 .4 2.3l-1.3 1.9a2.6 2.6 0 0 1-2.6 1.1C13.8 20 4 10.2 3 4.7 2.8 3.6 4.2 3.8 5.1 3.2Z"
      stroke={GREEN}
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);

function Header({ contact, typing }: HeaderProps) {
  return (
    <div
      data-testid="whatsapp-header"
      className="absolute top-0 left-0 right-0 z-[60] flex items-end"
      style={{
        height: STATUS_BAR_HEIGHT + NAV_HEIGHT,
        backgroundColor: "rgba(246,246,246,0.93)",
        backdropFilter: "blur(25px) saturate(180%)",
        WebkitBackdropFilter: "blur(25px) saturate(180%)",
        boxShadow: "inset 0 -0.33px 0 rgba(60,60,67,0.36)",
      }}
    >
      <div
        className="relative w-full flex items-center"
        style={{ height: NAV_HEIGHT, padding: "0 14px 8px 6px" }}
      >
        <div className="p-2">
          <BackChevron />
        </div>
        <div className="ml-0.5">
          <Avatar contact={contact} size={38} />
        </div>
        <div className="flex flex-col ml-2.5 flex-1 min-w-0">
          <span
            className="truncate"
            style={{
              fontSize: 16.5,
              fontWeight: 600,
              color: TEXT,
              letterSpacing: "-0.2px",
              lineHeight: "21px",
            }}
          >
            {contact.name}
          </span>
          <span
            data-testid="whatsapp-presence"
            style={{ fontSize: 12.5, color: META_GRAY, lineHeight: "16px" }}
          >
            {typing ? "typing…" : (contact.presence ?? "online")}
          </span>
        </div>
        <div className="flex items-center" style={{ gap: 22 }}>
          <VideoCallIcon />
          <PhoneCallIcon />
        </div>
      </div>
    </div>
  );
}

/** The default iOS chat wallpaper: warm beige with the doodle pattern */
function Background() {
  return (
    <div className="absolute inset-0" style={{ backgroundColor: "#EFEAE2" }}>
      <svg width="100%" height="100%" aria-hidden style={{ opacity: 0.38 }}>
        <defs>
          <pattern
            id="wa-doodle"
            width="180"
            height="180"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="#D5CCC0"
              strokeWidth="1.6"
              strokeLinecap="round"
            >
              <circle cx="28" cy="26" r="7" />
              <path d="M70 18c4-6 12-6 16 0M70 24c4-6 12-6 16 0" />
              <path d="M130 30l5-10 5 10-10 0Z" />
              <circle cx="160" cy="80" r="5" />
              <path d="M20 90c0-6 10-6 10 0s-10 6-10 0" />
              <path d="M60 70q8-10 16 0" />
              <path d="M100 95l6 6m0-6-6 6" />
              <path d="M140 130c6 0 6 10 0 10s-6-10 0-10" />
              <path d="M30 150q6-8 12 0t12 0" />
              <path d="M85 150a7 7 0 1 1 0 .1" />
              <path d="M165 160l4-8 4 8" />
              <path d="M115 55a5 5 0 1 1 0 .1" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#wa-doodle)" />
      </svg>
    </div>
  );
}

function DaySeparator({ label }: SeparatorProps) {
  return (
    <div
      className="w-full flex flex-col items-center"
      style={{ paddingTop: 14, gap: 10, paddingBottom: 6 }}
    >
      {/* The encryption notice is the very first thing in a WhatsApp thread,
          above the day pill. */}
      <div
        className="rounded-[8px] text-center"
        style={{
          backgroundColor: "#FFF5C4",
          padding: "6px 14px",
          maxWidth: 320,
          boxShadow: "0 1px 0.5px rgba(11,20,26,0.13)",
        }}
      >
        <span style={{ fontSize: 12.5, color: "#54656F", lineHeight: "17px" }}>
          <svg
            width="11"
            height="12"
            viewBox="0 0 11 12"
            fill="#54656F"
            aria-hidden
            style={{ display: "inline", marginRight: 4, marginTop: -2 }}
          >
            <path d="M5.5 0C3.8 0 2.4 1.4 2.4 3.1v1.2H2c-.8 0-1.4.6-1.4 1.4v4.4C.6 11.4 1.2 12 2 12h7c.8 0 1.4-.6 1.4-1.4V5.7c0-.8-.6-1.4-1.4-1.4h-.4V3.1C8.6 1.4 7.2 0 5.5 0Zm0 1.3c1 0 1.8.8 1.8 1.8v1.2H3.7V3.1c0-1 .8-1.8 1.8-1.8Z" />
          </svg>
          Messages and calls are end-to-end encrypted. Only people in this chat
          can read, listen to, or share them. Tap to learn more.
        </span>
      </div>
      <div
        className="rounded-[8px]"
        style={{
          backgroundColor: "rgba(255,255,255,0.92)",
          padding: "5px 12px",
          boxShadow: "0 1px 0.5px rgba(11,20,26,0.13)",
        }}
      >
        <span style={{ fontSize: 12.5, color: META_GRAY, fontWeight: 500 }}>
          {label ?? "Today"}
        </span>
      </div>
    </div>
  );
}

/** The exact tail path WhatsApp renders (mirrored for received) */
const BubbleTail = ({
  color,
  side,
}: {
  color: string;
  side: "left" | "right";
}) => (
  <svg
    viewBox="0 0 8 13"
    width="8"
    height="13"
    className="absolute top-0"
    style={
      side === "right" ? { right: -8 } : { left: -8, transform: "scaleX(-1)" }
    }
    aria-hidden
  >
    <path
      fill={color}
      d="M5.188 0H0v11.193l6.467-8.625C7.526 1.156 6.958 0 5.188 0z"
    />
  </svg>
);

const Ticks = ({ read }: { read: boolean }) => (
  <svg width="16" height="11" viewBox="0 0 16 11" fill="none" aria-hidden>
    <path
      d="M1 5.5 4 8.5 9.5 1.5"
      stroke={read ? TICK_BLUE : "#8696A0"}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 6.8 8.5 8.5 14.5 1.5"
      stroke={read ? TICK_BLUE : "#8696A0"}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function Bubble({ message, isMe, first }: BubbleProps) {
  const bg = isMe ? SENT_BG : "#FFFFFF";
  const time = new Date(message.timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      className={`flex w-full ${isMe ? "justify-end" : "justify-start"}`}
      style={{ paddingLeft: 18, paddingRight: 18, marginTop: first ? 10 : 2 }}
    >
      <div
        data-testid={isMe ? "bubble-me" : "bubble-them"}
        className="relative"
        style={{
          maxWidth: 280,
          backgroundColor: bg,
          color: TEXT,
          borderRadius: 13,
          borderTopRightRadius: isMe && first ? 0 : 13,
          borderTopLeftRadius: !isMe && first ? 0 : 13,
          padding: "5px 8px 6px 9px",
          fontSize: 16.5,
          lineHeight: "21px",
          letterSpacing: "-0.1px",
          wordBreak: "break-word",
          boxShadow: "0 1px 0.5px rgba(11,20,26,0.13)",
        }}
      >
        {first && <BubbleTail color={bg} side={isMe ? "right" : "left"} />}
        <span>
          {linkify(message.content, "text-[#027EB5] underline")}
          {/* spacer reserving room for the time + ticks block */}
          <span className="inline-block" style={{ width: isMe ? 74 : 50 }} />
        </span>
        <span
          className="absolute flex items-center"
          style={{ right: 8, bottom: 5, gap: 4 }}
        >
          <span
            style={{ fontSize: 11.5, color: META_GRAY, lineHeight: "15px" }}
          >
            {time}
          </span>
          {isMe && <Ticks read />}
        </span>
      </div>
    </motion.div>
  );
}

/** WhatsApp signals typing in the header presence line, not the transcript */
function TypingIndicator() {
  return null;
}

const PlusIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
    <path
      d="M11 2.5v17M2.5 11h17"
      stroke={GREEN}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const StickerIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M13.5 2H7a5 5 0 0 0-5 5v10a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5v-6.5L13.5 2Z"
      stroke="#8E8E93"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M13.5 2v3.5a5 5 0 0 0 5 5H22"
      stroke="#8E8E93"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <circle cx="8.6" cy="10.2" r="1.1" fill="#8E8E93" />
    <circle cx="14.2" cy="13.4" r="1.1" fill="#8E8E93" />
    <path
      d="M7.5 14.5c1.8 1.6 4 1.9 6 .9"
      stroke="#8E8E93"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const CameraIcon = () => (
  <svg width="25" height="21" viewBox="0 0 26 22" fill="none" aria-hidden>
    <path
      d="M8.4 3.4 9.6 1.6A1.4 1.4 0 0 1 10.8 1h4.4c.47 0 .9.23 1.17.6l1.23 1.8H21a4 4 0 0 1 4 4V17a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V7.4a4 4 0 0 1 4-4h3.4Z"
      stroke={GREEN}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="13" cy="11.8" r="4.6" stroke={GREEN} strokeWidth="1.8" />
  </svg>
);

const MicIcon = () => (
  <svg width="16" height="23" viewBox="0 0 16 23" fill="none" aria-hidden>
    <rect
      x="5"
      y="1"
      width="6"
      height="12.5"
      rx="3"
      stroke={GREEN}
      strokeWidth="1.8"
    />
    <path
      d="M1.2 10.5a6.8 6.8 0 0 0 13.6 0M8 17.8V22"
      stroke={GREEN}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const SendButton = () => (
  <div
    data-testid="whatsapp-send"
    className="rounded-full flex items-center justify-center shrink-0"
    style={{ width: 32, height: 32, backgroundColor: GREEN }}
  >
    <svg width="15" height="17" viewBox="0 0 14 16" fill="none" aria-hidden>
      <path
        d="M7 14.5v-12M2 7l5-5 5 5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

function InputBar({ typedValue, isMeTyping }: InputBarProps) {
  const hasText = typedValue.length > 0;
  return (
    <div
      data-testid="whatsapp-input"
      className="w-full flex items-center"
      style={{
        gap: 12,
        padding: "6px 12px 8px 14px",
        backgroundColor: "rgba(246,246,246,0.93)",
        backdropFilter: "blur(25px)",
        WebkitBackdropFilter: "blur(25px)",
      }}
    >
      <PlusIcon />
      <div
        className="flex-1 flex items-center"
        style={{
          minHeight: 35,
          borderRadius: 18,
          border: "0.5px solid #C6C6C8",
          backgroundColor: "#FFFFFF",
          padding: "4px 8px 4px 12px",
        }}
      >
        <div
          className="flex-1 flex items-center overflow-hidden"
          style={{ minHeight: 22 }}
        >
          {(hasText || isMeTyping) && (
            <span
              className="whitespace-pre"
              style={{
                fontSize: 17,
                lineHeight: "22px",
                color: TEXT,
                letterSpacing: "-0.2px",
              }}
            >
              {typedValue}
              <span className="imsg-caret" />
            </span>
          )}
        </div>
        <StickerIcon />
      </div>
      {hasText ? (
        <SendButton />
      ) : (
        <>
          <CameraIcon />
          <MicIcon />
        </>
      )}
    </div>
  );
}

export const whatsappSkin: SkinDefinition = {
  appFont:
    '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
  headerHeight: STATUS_BAR_HEIGHT + NAV_HEIGHT,
  inputBarBackground: "rgba(246,246,246,0.93)",
  Header,
  Bubble,
  InputBar,
  TypingIndicator,
  DaySeparator,
  Background,
  keyboard: { returnLabel: "return" },
};
