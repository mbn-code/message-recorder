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
/* Instagram DM — dark appearance                                      */
/* ------------------------------------------------------------------ */

const SENT_BLUE = "#3797F0";
// Instagram DM outgoing bubbles are the brand blue→purple gradient, not flat.
const SENT_GRADIENT =
  "linear-gradient(150deg, #4661F1 0%, #6F49DE 52%, #9A3BC6 100%)";
const RECEIVED_GRAY = "#262626";
const META_GRAY = "#A8A8A8";
const NAV_HEIGHT = 54;
const AVATAR_COLUMN = 32; // 24px avatar + 8px gap

const BackArrow = () => (
  <svg
    aria-label="Back"
    fill="currentColor"
    height="24"
    role="img"
    viewBox="0 0 24 24"
    width="24"
  >
    <line
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      x1="2.909"
      x2="22.001"
      y1="12.004"
      y2="12.004"
    />
    <polyline
      fill="none"
      points="9.276 4.726 2.001 12.004 9.276 19.274"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
);

const AudioCallIcon = () => (
  <svg
    aria-label="Audio call"
    fill="none"
    height="24"
    viewBox="0 0 24 24"
    width="24"
  >
    <path
      d="M5 2.8 6.8 1.6a1.6 1.6 0 0 1 2.2.4 12.6 12.6 0 0 1 2.4 4.5 1.7 1.7 0 0 1-.4 1.5l-1 1.1a.6.6 0 0 0-.1.6 9.7 9.7 0 0 0 4.4 4.4.6.6 0 0 0 .6-.1l1.1-1a1.7 1.7 0 0 1 1.5-.4 12.6 12.6 0 0 1 4.5 2.4 1.6 1.6 0 0 1 .4 2.2L21.2 19a2.5 2.5 0 0 1-2.5 1.1C13.5 19.4 4.6 10.5 3.9 5.3A2.5 2.5 0 0 1 5 2.8Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

const VideoCallIcon = () => (
  <svg
    aria-label="Video call"
    fill="none"
    height="24"
    viewBox="0 0 24 24"
    width="24"
  >
    <rect
      x="1"
      y="4.5"
      width="15.5"
      height="15"
      rx="3.5"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="m16.5 10 4.6-3.5a1 1 0 0 1 1.6.8v9.4a1 1 0 0 1-1.6.8L16.5 14"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

function Header({ contact, typing }: HeaderProps) {
  return (
    <div
      data-testid="instagram-header"
      className="absolute top-0 left-0 right-0 z-[60] flex items-end text-white"
      style={{
        height: STATUS_BAR_HEIGHT + NAV_HEIGHT,
        backgroundColor: "rgba(0,0,0,0.95)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "0.33px solid #262626",
      }}
    >
      <div
        className="relative w-full flex items-center"
        style={{ height: NAV_HEIGHT, padding: "0 16px 10px 12px" }}
      >
        <div className="p-1">
          <BackArrow />
        </div>
        <div className="ml-2">
          <Avatar contact={contact} size={32} fallback="silhouette" />
        </div>
        <div className="flex flex-col ml-3 flex-1 min-w-0">
          <span
            className="truncate"
            style={{
              fontSize: 16,
              fontWeight: 600,
              lineHeight: "20px",
              letterSpacing: "-0.2px",
            }}
          >
            {contact.name}
          </span>
          <span
            className="truncate flex items-center"
            style={{
              fontSize: 12,
              color: META_GRAY,
              lineHeight: "15px",
              gap: 5,
            }}
          >
            {typing ? (
              "Typing…"
            ) : (
              <>
                <span
                  className="rounded-full"
                  style={{
                    width: 7,
                    height: 7,
                    backgroundColor: "#2ECC71",
                    display: "inline-block",
                  }}
                />
                {contact.presence ?? "Active now"}
              </>
            )}
          </span>
        </div>
        <div className="flex items-center" style={{ gap: 20 }}>
          <AudioCallIcon />
          <VideoCallIcon />
        </div>
      </div>
    </div>
  );
}

function DaySeparator({ label }: SeparatorProps) {
  const stamp =
    label ??
    new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  return (
    <div
      className="w-full flex justify-center"
      style={{ paddingTop: 18, paddingBottom: 10 }}
    >
      <span style={{ fontSize: 12, fontWeight: 500, color: "#737373" }}>
        Today {stamp}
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
    borderTopLeftRadius: !isMe && !first ? 6 : 20,
    borderBottomLeftRadius: !isMe && !last ? 6 : 20,
    borderTopRightRadius: isMe && !first ? 6 : 20,
    borderBottomRightRadius: isMe && !last ? 6 : 20,
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 480 }}
        className={`flex w-full items-end ${isMe ? "justify-end" : "justify-start"}`}
        style={{ paddingLeft: 16, paddingRight: 16, marginTop: first ? 8 : 2 }}
      >
        {!isMe && (
          <div className="shrink-0 self-end" style={{ width: AVATAR_COLUMN }}>
            {last && (
              <Avatar contact={contact} size={24} fallback="silhouette" />
            )}
          </div>
        )}
        <div
          data-testid={isMe ? "bubble-me" : "bubble-them"}
          style={{
            maxWidth: 250,
            background: isMe ? SENT_GRADIENT : RECEIVED_GRAY,
            color: "#FFFFFF",
            ...radii,
            padding: "8px 12px",
            fontSize: 15.5,
            lineHeight: "20px",
            letterSpacing: "-0.1px",
            wordBreak: "break-word",
          }}
        >
          {linkify(
            message.content,
            isMe ? "text-white underline" : "text-[#E0F1FF] underline",
          )}
        </div>
      </motion.div>
      {showReceipt && isMe && (
        <div
          data-testid="instagram-receipt"
          className="w-full flex justify-end"
          style={{ paddingRight: 16, marginTop: 4 }}
        >
          <span style={{ fontSize: 11, color: META_GRAY }}>Seen</span>
        </div>
      )}
    </>
  );
}

function TypingIndicator({ contact }: TypingIndicatorProps) {
  return (
    <div
      className="flex w-full items-end justify-start"
      style={{ paddingLeft: 16, marginTop: 8 }}
    >
      <div className="shrink-0 self-end" style={{ width: AVATAR_COLUMN }}>
        <Avatar contact={contact} size={24} fallback="silhouette" />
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
              backgroundColor: META_GRAY,
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

const CameraButton = () => (
  <div
    className="rounded-full flex items-center justify-center shrink-0"
    style={{ width: 32, height: 32, background: SENT_GRADIENT }}
  >
    <svg
      aria-label="Camera"
      fill="#FFFFFF"
      height="19"
      viewBox="0 0 24 24"
      width="19"
    >
      <path d="M12 7a5 5 0 1 0 5 5 5 5 0 0 0-5-5Zm0 8a3 3 0 1 1 3-3 3.003 3.003 0 0 1-3 3Zm9.001-9h-3.193L17.2 4.4a1.01 1.01 0 0 0-.8-.4H7.599a1.009 1.009 0 0 0-.8.4L6.192 6H2.999a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h18.002a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3Zm1 13a1 1 0 0 1-1 1H2.999a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h3.193a1 1 0 0 0 .8-.4L7.599 6h8.802l.599 1.6a1 1 0 0 0 .8.4h3.193a1 1 0 0 1 1 1Z" />
    </svg>
  </div>
);

const VoiceIcon = () => (
  <svg
    aria-label="Voice clip"
    fill="currentColor"
    height="24"
    role="img"
    viewBox="0 0 24 24"
    width="24"
  >
    <path
      d="M19.5 10.671v.897a7.5 7.5 0 0 1-15 0v-.897"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
    <line
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="2"
      x1="12"
      x2="12"
      y1="19.068"
      y2="22"
    />
    <line
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="2"
      x1="8.706"
      x2="15.104"
      y1="22"
      y2="22"
    />
    <path
      d="M12 15.745a4 4 0 0 1-4-4V6a4 4 0 0 1 8 0v5.745a4 4 0 0 1-4 4Z"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
);

const PhotoIcon = () => (
  <svg
    aria-label="Add photo or video"
    fill="currentColor"
    height="24"
    role="img"
    viewBox="0 0 24 24"
    width="24"
  >
    <path
      d="M6.549 5.013A1.557 1.557 0 1 0 8.106 6.57a1.557 1.557 0 0 0-1.557-1.557Z"
      fillRule="evenodd"
    />
    <path
      d="m2 18.605 3.901-3.9a.908.908 0 0 1 1.284 0l2.807 2.806a.908.908 0 0 0 1.283 0l5.534-5.534a.908.908 0 0 1 1.283 0l3.905 3.905"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="2"
    />
    <path
      d="M18.44 2.004A3.56 3.56 0 0 1 22 5.564h0v12.873a3.56 3.56 0 0 1-3.56 3.56H5.568a3.56 3.56 0 0 1-3.56-3.56V5.563a3.56 3.56 0 0 1 3.56-3.56Z"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
);

const StickerIcon = () => (
  <svg
    aria-label="Choose a GIF or sticker"
    fill="currentColor"
    height="24"
    role="img"
    viewBox="0 0 24 24"
    width="24"
  >
    <path
      d="M13.11 22H7.416A5.417 5.417 0 0 1 2 16.583V7.417A5.417 5.417 0 0 1 7.417 2h9.166A5.417 5.417 0 0 1 22 7.417v5.836a2.083 2.083 0 0 1-.626 1.488l-6.808 6.664A2.083 2.083 0 0 1 13.11 22Z"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
    <circle cx="8.238" cy="9.943" r="1.335" />
    <circle cx="15.762" cy="9.943" r="1.335" />
    <path
      d="M15.174 15.23a4.887 4.887 0 0 1-6.937-.301"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
    <path
      d="M22 10.833v1.629a1.25 1.25 0 0 1-1.25 1.25h-1.79a5.417 5.417 0 0 0-5.417 5.417v1.62a1.25 1.25 0 0 1-1.25 1.25H9.897"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
);

const PlusCircleIcon = () => (
  <svg
    aria-label="See more options"
    fill="none"
    height="24"
    viewBox="0 0 24 24"
    width="24"
  >
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
    <path
      d="M12 7.5v9M7.5 12h9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

function InputBar({ typedValue, isMeTyping }: InputBarProps) {
  const hasContent = isMeTyping || typedValue !== "";

  return (
    <div
      data-testid="instagram-input"
      className="w-full flex items-center"
      style={{ padding: "8px 12px", backgroundColor: "#000000" }}
    >
      <div
        className="w-full flex items-center"
        style={{
          minHeight: 44,
          backgroundColor: RECEIVED_GRAY,
          borderRadius: 22,
          padding: "6px 12px 6px 6px",
          gap: 10,
        }}
      >
        <CameraButton />
        <div
          className="flex-1 relative flex items-center overflow-hidden"
          style={{ minHeight: 24 }}
        >
          {hasContent ? (
            <span
              className="whitespace-pre text-white"
              style={{ fontSize: 15.5, lineHeight: "20px" }}
            >
              {typedValue}
              <span
                className="imsg-caret"
                style={{ backgroundColor: "#3797F0" }}
              />
            </span>
          ) : (
            <span style={{ fontSize: 15.5, color: META_GRAY }}>Message…</span>
          )}
        </div>
        {hasContent ? (
          <button
            data-testid="instagram-send"
            className="shrink-0"
            style={{
              color: SENT_BLUE,
              fontWeight: 600,
              fontSize: 15.5,
              padding: "0 6px",
            }}
          >
            Send
          </button>
        ) : (
          <div
            className="flex items-center text-white shrink-0"
            style={{ gap: 14, paddingRight: 4 }}
          >
            <VoiceIcon />
            <PhotoIcon />
            <StickerIcon />
            <PlusCircleIcon />
          </div>
        )}
      </div>
    </div>
  );
}

export const instagramSkin: SkinDefinition = {
  appFont:
    '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
  headerHeight: STATUS_BAR_HEIGHT + NAV_HEIGHT,
  inputBarBackground: "#000000",
  Header,
  Bubble,
  InputBar,
  TypingIndicator,
  DaySeparator,
  keyboard: { returnLabel: "send", returnAccent: SENT_BLUE },
};
