"use client";

import React from "react";
import { motion } from "framer-motion";
import { STATUS_BAR_HEIGHT } from "@/constants/device";
import { Avatar, linkify, clockNow } from "./shared";
import {
  HeaderProps,
  BubbleProps,
  InputBarProps,
  TypingIndicatorProps,
  SeparatorProps,
  SkinDefinition,
} from "./types";

/* ------------------------------------------------------------------ */
/* Facebook Messenger iOS — light appearance                           */
/* ------------------------------------------------------------------ */

const BLUE = "#0084FF";
const RECEIVED_GRAY = "#F0F0F0";
const NAV_HEIGHT = 52;
const AVATAR_COLUMN = 36; // 28px avatar + 8px gap

const BackChevron = () => (
  <svg width="12" height="21" viewBox="0 0 13 22" fill="none" aria-hidden>
    <path
      d="M11.5 1.5 2 11l9.5 9.5"
      stroke={BLUE}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PhoneIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill={BLUE} aria-hidden>
    <path d="M5.8 2.4 7.7 1.2a1.9 1.9 0 0 1 2.6.5 13.6 13.6 0 0 1 2.4 4.7 2 2 0 0 1-.5 1.8l-.9 1a.7.7 0 0 0-.1.7 10 10 0 0 0 4.3 4.3.7.7 0 0 0 .7-.1l1-.9a2 2 0 0 1 1.8-.5 13.6 13.6 0 0 1 4.7 2.4 1.9 1.9 0 0 1 .5 2.6l-1.2 1.9a2.9 2.9 0 0 1-2.9 1.3C14.3 19.9 4.1 9.7 3.1 3.9a2.9 2.9 0 0 1 2.7-1.5Z" />
  </svg>
);

const VideoIcon = () => (
  <svg width="26" height="17" viewBox="0 0 28 18" fill={BLUE} aria-hidden>
    <rect x="0" y="0" width="19.5" height="18" rx="5" />
    <path d="M21.5 6.2 26 3a1.2 1.2 0 0 1 2 1v10a1.2 1.2 0 0 1-2 1l-4.5-3.2V6.2Z" />
  </svg>
);

function Header({ contact }: HeaderProps) {
  return (
    <div
      data-testid="messenger-header"
      className="absolute top-0 left-0 right-0 z-[60] flex items-end"
      style={{
        height: STATUS_BAR_HEIGHT + NAV_HEIGHT,
        backgroundColor: "rgba(255,255,255,0.93)",
        backdropFilter: "blur(25px) saturate(180%)",
        WebkitBackdropFilter: "blur(25px) saturate(180%)",
        boxShadow: "inset 0 -0.33px 0 rgba(60,60,67,0.29)",
      }}
    >
      <div
        className="relative w-full flex items-center"
        style={{ height: NAV_HEIGHT, padding: "0 16px 8px 8px" }}
      >
        <div className="p-2">
          <BackChevron />
        </div>
        <div className="relative">
          <Avatar contact={contact} size={36} fallback="silhouette" />
          <div
            className="absolute rounded-full"
            style={{
              width: 10,
              height: 10,
              right: 0,
              bottom: 0,
              backgroundColor: "#31A24C",
              border: "2px solid #FFFFFF",
            }}
          />
        </div>
        <div className="flex flex-col ml-2.5 flex-1 min-w-0">
          <span
            className="truncate"
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "#050505",
              letterSpacing: "-0.2px",
              lineHeight: "20px",
            }}
          >
            {contact.name}
          </span>
          <span style={{ fontSize: 12, color: "#65676B", lineHeight: "15px" }}>
            {contact.presence ?? "Active now"}
          </span>
        </div>
        <div className="flex items-center" style={{ gap: 22 }}>
          <PhoneIcon />
          <VideoIcon />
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
      <span
        style={{
          fontSize: 11.5,
          fontWeight: 500,
          color: "#8A8D91",
          letterSpacing: "0.2px",
        }}
      >
        {(label ?? clockNow()).toUpperCase()}
      </span>
    </div>
  );
}

function Bubble({
  message,
  contact,
  isMe,
  first,
  last,
  showReceipt,
}: BubbleProps) {
  const radii = {
    borderTopLeftRadius: !isMe && !first ? 4 : 18,
    borderBottomLeftRadius: !isMe && !last ? 4 : 18,
    borderTopRightRadius: isMe && !first ? 4 : 18,
    borderBottomRightRadius: isMe && !last ? 4 : 18,
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 480 }}
        className={`flex w-full items-end ${isMe ? "justify-end" : "justify-start"}`}
        style={{ paddingLeft: 12, paddingRight: 12, marginTop: first ? 8 : 2 }}
      >
        {!isMe && (
          <div className="shrink-0 self-end" style={{ width: AVATAR_COLUMN }}>
            {last && (
              <Avatar contact={contact} size={28} fallback="silhouette" />
            )}
          </div>
        )}
        <div
          data-testid={isMe ? "bubble-me" : "bubble-them"}
          style={{
            maxWidth: 254,
            background: isMe ? BLUE : RECEIVED_GRAY,
            color: isMe ? "#FFFFFF" : "#050505",
            ...radii,
            padding: "8px 12px",
            fontSize: 16.5,
            lineHeight: "21px",
            letterSpacing: "-0.2px",
            wordBreak: "break-word",
          }}
        >
          {linkify(
            message.content,
            isMe ? "text-white underline" : "text-[#0084FF] underline",
          )}
        </div>
      </motion.div>
      {showReceipt && isMe && (
        <div
          className="w-full flex justify-end"
          style={{ paddingRight: 14, marginTop: 3 }}
        >
          {contact.avatarUrl ? (
            <Avatar contact={contact} size={16} fallback="silhouette" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden>
              <circle cx="7" cy="7" r="7" fill={BLUE} />
              <path
                d="m4 7.2 2 2L10 5"
                stroke="#FFF"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      )}
    </>
  );
}

function TypingIndicator({ contact }: TypingIndicatorProps) {
  return (
    <div
      className="flex w-full items-end justify-start"
      style={{ paddingLeft: 12, marginTop: 8 }}
    >
      <div className="shrink-0 self-end" style={{ width: AVATAR_COLUMN }}>
        <Avatar contact={contact} size={28} fallback="silhouette" />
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
              width: 7,
              height: 7,
              backgroundColor: "#90949C",
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

const ComposerIcon = ({ children }: { children: React.ReactNode }) => (
  <div
    className="shrink-0 flex items-center justify-center"
    style={{ width: 28, height: 28 }}
  >
    {children}
  </div>
);

function InputBar({ typedValue, isMeTyping }: InputBarProps) {
  const hasText = typedValue.length > 0;
  return (
    <div
      data-testid="messenger-input"
      className="w-full flex items-center"
      style={{
        gap: 10,
        padding: "6px 12px 8px 12px",
        backgroundColor: "rgba(255,255,255,0.93)",
      }}
    >
      {!hasText && (
        <>
          <ComposerIcon>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill={BLUE}
              aria-hidden
            >
              <circle
                cx="12"
                cy="12"
                r="11"
                fill="none"
                stroke={BLUE}
                strokeWidth="2"
              />
              <path
                d="M12 7.5v9M7.5 12h9"
                stroke={BLUE}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </ComposerIcon>
          <ComposerIcon>
            <svg
              width="24"
              height="24"
              viewBox="0 0 26 22"
              fill="none"
              aria-hidden
            >
              <path
                d="M8.4 3.4 9.6 1.6A1.4 1.4 0 0 1 10.8 1h4.4c.47 0 .9.23 1.17.6l1.23 1.8H21a4 4 0 0 1 4 4V17a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V7.4a4 4 0 0 1 4-4h3.4Z"
                fill={BLUE}
              />
              <circle cx="13" cy="11.8" r="4" fill="#FFF" />
            </svg>
          </ComposerIcon>
          <ComposerIcon>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill={BLUE}
              aria-hidden
            >
              <rect x="1" y="1" width="22" height="22" rx="6" />
              <circle cx="8" cy="9" r="2" fill="#FFF" />
              <path
                d="m3 19 5.5-5.5a1.3 1.3 0 0 1 1.8 0L13 16l3.7-3.7a1.3 1.3 0 0 1 1.8 0L22 15.8V18a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v1Z"
                fill="#FFF"
              />
            </svg>
          </ComposerIcon>
          <ComposerIcon>
            <svg
              width="22"
              height="24"
              viewBox="0 0 16 23"
              fill={BLUE}
              aria-hidden
            >
              <rect x="4.5" y="0.5" width="7" height="13.5" rx="3.5" />
              <path
                d="M1.2 10.5a6.8 6.8 0 0 0 13.6 0M8 18.2V22"
                stroke={BLUE}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </ComposerIcon>
        </>
      )}
      <div
        className="flex-1 flex items-center"
        style={{
          minHeight: 36,
          borderRadius: 18,
          backgroundColor: RECEIVED_GRAY,
          padding: "6px 10px 6px 12px",
        }}
      >
        <div
          className="flex-1 flex items-center overflow-hidden"
          style={{ minHeight: 21 }}
        >
          {hasText || isMeTyping ? (
            <span
              className="whitespace-pre"
              style={{ fontSize: 16.5, lineHeight: "21px", color: "#050505" }}
            >
              {typedValue}
              <span className="imsg-caret" style={{ backgroundColor: BLUE }} />
            </span>
          ) : (
            <span style={{ fontSize: 16.5, color: "#65676B" }}>Aa</span>
          )}
        </div>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="#65676B"
          aria-hidden
        >
          <circle cx="12" cy="12" r="11" />
          <circle cx="8.3" cy="9.5" r="1.4" fill="#FFF" />
          <circle cx="15.7" cy="9.5" r="1.4" fill="#FFF" />
          <path
            d="M6.8 13.5a5.5 5.5 0 0 0 10.4 0"
            stroke="#FFF"
            strokeWidth="1.7"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {hasText ? (
        <svg
          data-testid="messenger-send"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill={BLUE}
          aria-hidden
        >
          <path d="M2 2.5 22.4 11a1.1 1.1 0 0 1 0 2L2 21.5c-.85.35-1.7-.5-1.3-1.33L4.5 13 14 12 4.5 11 .7 3.83C.3 3 1.15 2.15 2 2.5Z" />
        </svg>
      ) : (
        <svg width="24" height="24" viewBox="0 0 24 24" fill={BLUE} aria-hidden>
          <path d="M7.2 10.6 11 3.4a1.7 1.7 0 0 1 1.5-.9c1.2 0 2.2 1 2.2 2.2v4h4.5a2.6 2.6 0 0 1 2.6 3l-1 6.2a2.6 2.6 0 0 1-2.6 2.2H9.6a2.4 2.4 0 0 1-2.4-2.4v-7.1ZM5.4 10.5H3.6A1.6 1.6 0 0 0 2 12.1v6.3A1.6 1.6 0 0 0 3.6 20h1.8V10.5Z" />
        </svg>
      )}
    </div>
  );
}

export const messengerSkin: SkinDefinition = {
  appFont:
    '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
  headerHeight: STATUS_BAR_HEIGHT + NAV_HEIGHT,
  inputBarBackground: "rgba(255,255,255,0.93)",
  Header,
  Bubble,
  InputBar,
  TypingIndicator,
  DaySeparator,
  keyboard: { returnLabel: "return" },
};
