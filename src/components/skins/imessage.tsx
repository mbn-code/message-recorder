"use client";

import React from "react";
import { motion } from "framer-motion";
import { STATUS_BAR_HEIGHT } from "@/constants/device";
import { LinkPreview, Reaction } from "@/types";
import {
  Avatar,
  linkify,
  clockNow,
  isBareUrl,
  emojiOnlyCount,
  linkMeta,
} from "./shared";
import {
  HeaderProps,
  BubbleProps,
  InputBarProps,
  SeparatorProps,
  SkinDefinition,
} from "./types";

/* ------------------------------------------------------------------ */
/* iOS 17 Messages — light appearance                                  */
/* ------------------------------------------------------------------ */

const BLUE = "#007AFF";
const BUBBLE_GRAY = "#E9E9EB";
const NAV_HEIGHT = 72;

const BackChevron = () => (
  <svg width="13" height="22" viewBox="0 0 13 22" fill="none" aria-hidden>
    <path
      d="M11.5 1.5 2 11l9.5 9.5"
      stroke={BLUE}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FaceTimeIcon = () => (
  <svg width="29" height="19" viewBox="0 0 29 19" fill="none" aria-hidden>
    <rect
      x="1"
      y="1"
      width="18.5"
      height="17"
      rx="4.5"
      stroke={BLUE}
      strokeWidth="2"
    />
    <path
      d="M23.2 6.2 26.6 3.7c.6-.45 1.4 0 1.4.75v10.1c0 .75-.8 1.2-1.4.75l-3.4-2.5V6.2Z"
      stroke={BLUE}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

function Header({ contact }: HeaderProps) {
  return (
    <div
      data-testid="imessage-header"
      className="absolute top-0 left-0 right-0 z-[60] flex items-end"
      style={{
        height: STATUS_BAR_HEIGHT + NAV_HEIGHT,
        backgroundColor: "rgba(250,250,250,0.93)",
        backdropFilter: "blur(25px) saturate(180%)",
        WebkitBackdropFilter: "blur(25px) saturate(180%)",
        boxShadow: "inset 0 -0.33px 0 rgba(60,60,67,0.36)",
      }}
    >
      <div className="relative w-full" style={{ height: NAV_HEIGHT }}>
        {/* back */}
        <div className="absolute left-[10px] top-[14px] p-1">
          <BackChevron />
        </div>
        {/* avatar + name */}
        <div className="absolute left-1/2 -translate-x-1/2 top-0 flex flex-col items-center">
          <Avatar contact={contact} size={50} />
          <div className="flex items-center mt-[3px]" style={{ gap: 3 }}>
            <span
              style={{
                fontSize: 12.5,
                color: "#000000",
                letterSpacing: "0.05px",
              }}
            >
              {contact.name}
            </span>
            <svg
              width="6.5"
              height="9"
              viewBox="0 0 7 10"
              fill="none"
              aria-hidden
            >
              <path
                d="M1 1l4 4-4 4"
                stroke="#8E8E93"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        {/* FaceTime */}
        <div className="absolute right-[16px] top-[22px]">
          <FaceTimeIcon />
        </div>
      </div>
    </div>
  );
}

function DaySeparator({ label }: SeparatorProps) {
  return (
    <div
      className="w-full flex justify-center"
      style={{ paddingTop: 16, paddingBottom: 10 }}
    >
      <span style={{ fontSize: 11, color: "#8E8E93" }}>
        <span style={{ fontWeight: 600 }}>Today</span> {label ?? clockNow()}
      </span>
    </div>
  );
}

/** iMessage rich link preview: a bare URL becomes a card, not underlined text. */
// A loose emoji for the preview hero, inferred from the URL — gift links get a
// gift, shops a bag, etc., with a neutral globe fallback so any link reads as a
// real preview rather than a placeholder.
function heroGlyph(url: string): string {
  const u = url.toLowerCase();
  if (/gift|present|birthday|surprise/.test(u)) return "🎁";
  if (/shop|store|buy|order|cart|checkout/.test(u)) return "🛍️";
  if (/music|spotify|song|track|album/.test(u)) return "🎵";
  if (/watch|video|youtu|tube|movie|film/.test(u)) return "🎬";
  if (/news|blog|article|post|read/.test(u)) return "📰";
  if (/food|recipe|menu|eat|restaurant/.test(u)) return "🍽️";
  if (/photo|gallery|album|insta|pic/.test(u)) return "📷";
  return "🌐";
}

function LinkPreviewCard({
  url,
  isMe,
  tail,
  preview,
}: {
  url: string;
  isMe: boolean;
  tail: string;
  preview?: LinkPreview;
}) {
  const meta = linkMeta(url);
  const host = preview?.domain ?? meta.host;
  const title = preview?.title ?? meta.title;
  // A stable, brand-ish hero gradient seeded by the host so it's consistent.
  let h = 0;
  for (let i = 0; i < host.length; i++) h = (h * 31 + host.charCodeAt(i)) % 360;
  const hero = `linear-gradient(135deg, hsl(${h} 62% 58%), hsl(${(h + 38) % 360} 64% 46%))`;
  const glyph = preview?.glyph ?? heroGlyph(url);
  return (
    <div
      data-testid={isMe ? "bubble-me" : "bubble-them"}
      className={`relative overflow-hidden ${tail}`}
      style={
        {
          width: 248,
          borderRadius: 18,
          backgroundColor: "#F1F1F3",
          "--imsg-bubble": "#F1F1F3",
          "--imsg-bg": "#FFFFFF",
        } as React.CSSProperties
      }
    >
      {preview?.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview.image}
          alt=""
          style={{
            width: "100%",
            height: 150,
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : (
        <div
          style={{ height: 150, background: hero }}
          className="flex items-center justify-center"
        >
          <span style={{ fontSize: 40, opacity: 0.92 }}>{glyph}</span>
        </div>
      )}
      <div style={{ padding: "8px 12px 9px" }}>
        <div
          style={{
            fontSize: 15,
            fontWeight: 500,
            color: "#000",
            lineHeight: "19px",
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 12.5,
            color: "#8E8E93",
            marginTop: 1,
            textTransform: "lowercase",
          }}
        >
          {host}
        </div>
      </div>
    </div>
  );
}

/** iMessage tapback badge that overlaps the bubble's outer-top corner. A
 *  reaction on the other party's bubble is yours (blue); on your own bubble
 *  it's theirs (gray). */
function Tapback({ reaction, isMe }: { reaction: Reaction; isMe: boolean }) {
  const mine = !isMe; // you react to their bubbles
  const bg = mine ? "#0A7CFF" : "#E9E9EB";
  const fg = mine ? "#FFFFFF" : "#3C3C43";
  const glyph = (() => {
    switch (reaction) {
      case "heart":
        return (
          <svg width="15" height="14" viewBox="0 0 16 15" fill={fg} aria-hidden>
            <path d="M8 14.5C2 10.6 0.5 7.8 0.5 5.1 0.5 2.8 2.3 1 4.5 1c1.5 0 2.7.8 3.5 2 .8-1.2 2-2 3.5-2 2.2 0 4 1.8 4 4.1 0 2.7-1.5 5.5-7.5 9.4Z" />
          </svg>
        );
      case "like":
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill={fg} aria-hidden>
            <path d="M2 10h3v11H2zM7 21h9.5a2 2 0 0 0 2-1.5l2-7a2 2 0 0 0-2-2.5H14V4a2 2 0 0 0-2-2c-.7 0-1.3.5-1.5 1.2L7 10.5V21Z" />
          </svg>
        );
      case "dislike":
        return (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill={fg}
            aria-hidden
            style={{ transform: "rotate(180deg)" }}
          >
            <path d="M2 10h3v11H2zM7 21h9.5a2 2 0 0 0 2-1.5l2-7a2 2 0 0 0-2-2.5H14V4a2 2 0 0 0-2-2c-.7 0-1.3.5-1.5 1.2L7 10.5V21Z" />
          </svg>
        );
      case "haha":
        return (
          <span style={{ fontSize: 11, fontWeight: 700, color: fg }}>HA</span>
        );
      case "emphasize":
        return (
          <span style={{ fontSize: 15, fontWeight: 700, color: fg }}>!!</span>
        );
      case "question":
        return (
          <span style={{ fontSize: 14, fontWeight: 700, color: fg }}>?</span>
        );
    }
  })();
  return (
    <div
      data-testid="imessage-tapback"
      className="absolute z-10 flex items-center justify-center rounded-full"
      style={{
        top: -16,
        [isMe ? "right" : "left"]: -14,
        width: 30,
        height: 30,
        backgroundColor: bg,
        boxShadow: "0 1px 2px rgba(0,0,0,0.18)",
      }}
    >
      {/* two connector dots toward the bubble */}
      <span
        className="absolute rounded-full"
        style={{
          width: 9,
          height: 9,
          bottom: -2,
          [isMe ? "right" : "left"]: 1,
          backgroundColor: bg,
        }}
      />
      <span
        className="absolute rounded-full"
        style={{
          width: 4,
          height: 4,
          bottom: -6,
          [isMe ? "right" : "left"]: 0,
          backgroundColor: bg,
        }}
      />
      <span className="relative flex items-center justify-center">{glyph}</span>
    </div>
  );
}

function Bubble({ message, isMe, first, last, showReceipt }: BubbleProps) {
  const tailClass = last ? (isMe ? "imsg-tail-me" : "imsg-tail-them") : "";
  const link = isBareUrl(message.content);
  const emoji = emojiOnlyCount(message.content);
  const isEmoji = emoji >= 1 && emoji <= 3;

  // Outgoing bubbles launch up from the composer with a touch more energy;
  // incoming ones settle in gently with no scale-pop — matching iOS.
  const entrance = isMe
    ? {
        initial: { opacity: 0, scale: 0.9, y: 22 },
        transition: { type: "spring" as const, damping: 24, stiffness: 460 },
      }
    : {
        initial: { opacity: 0, scale: 1, y: 8 },
        transition: { type: "spring" as const, damping: 30, stiffness: 320 },
      };

  return (
    <>
      <motion.div
        initial={entrance.initial}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={entrance.transition}
        className={`flex w-full ${isMe ? "justify-end" : "justify-start"}`}
        style={{
          paddingLeft: 16,
          paddingRight: 16,
          // leave headroom for a tapback badge that overlaps the bubble top
          marginTop: (first ? 8 : 1.5) + (message.reaction ? 14 : 0),
          transformOrigin: isMe ? "bottom right" : "bottom left",
        }}
      >
        {link ? (
          <LinkPreviewCard
            url={message.content.trim()}
            isMe={isMe}
            tail={tailClass}
            preview={message.preview}
          />
        ) : isEmoji ? (
          <div
            data-testid={isMe ? "bubble-me" : "bubble-them"}
            className="relative"
            style={{
              fontSize: emoji === 1 ? 52 : emoji === 2 ? 44 : 38,
              lineHeight: 1.12,
              padding: "2px 4px",
            }}
          >
            {message.reaction && (
              <Tapback reaction={message.reaction} isMe={isMe} />
            )}
            {message.content}
          </div>
        ) : (
          <div
            data-testid={isMe ? "bubble-me" : "bubble-them"}
            className={`relative ${tailClass}`}
            style={
              {
                maxWidth: 271,
                backgroundColor: isMe ? BLUE : BUBBLE_GRAY,
                color: isMe ? "#FFFFFF" : "#000000",
                borderRadius: 18,
                padding: "6.5px 12px",
                fontSize: 17,
                lineHeight: "22px",
                letterSpacing: "-0.2px",
                wordBreak: "break-word",
                "--imsg-bubble": isMe ? BLUE : BUBBLE_GRAY,
                "--imsg-bg": "#FFFFFF",
              } as React.CSSProperties
            }
          >
            {message.reaction && (
              <Tapback reaction={message.reaction} isMe={isMe} />
            )}
            {linkify(
              message.content,
              isMe
                ? "underline underline-offset-2 text-white"
                : "underline underline-offset-2 text-[#007AFF]",
            )}
          </div>
        )}
      </motion.div>
      {showReceipt && isMe && (
        <div
          data-testid="imessage-receipt"
          className="w-full flex justify-end"
          style={{ paddingRight: 16, marginTop: 3 }}
        >
          {message.status === "read" ? (
            <span style={{ fontSize: 11, color: "#8E8E93" }}>
              <span style={{ fontWeight: 600 }}>Read</span>{" "}
              {message.readAt ?? clockNow()}
            </span>
          ) : (
            <span style={{ fontSize: 11, fontWeight: 500, color: "#8E8E93" }}>
              Delivered
            </span>
          )}
        </div>
      )}
    </>
  );
}

function TypingIndicator() {
  return (
    <div
      className="flex w-full justify-start"
      style={{ paddingLeft: 16, marginTop: 8 }}
    >
      <div className="relative">
        {/* tail dots */}
        <div
          className="absolute rounded-full"
          style={{
            width: 11,
            height: 11,
            left: -1,
            bottom: -1,
            backgroundColor: BUBBLE_GRAY,
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 5.5,
            height: 5.5,
            left: -6,
            bottom: -6,
            backgroundColor: BUBBLE_GRAY,
          }}
        />
        <div
          className="relative flex items-center"
          style={{
            backgroundColor: BUBBLE_GRAY,
            borderRadius: 20,
            padding: "13px 15px",
            gap: 5,
          }}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="imsg-typing-dot rounded-full"
              style={{
                width: 9,
                height: 9,
                backgroundColor: "#9B9B9F",
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const PlusIcon = () => (
  <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden>
    <path
      d="M8.5 1.5v14M1.5 8.5h14"
      stroke="#808084"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const MicIcon = () => (
  <svg width="13" height="19" viewBox="0 0 14 20" fill="none" aria-hidden>
    <rect
      x="4.4"
      y="0.8"
      width="5.2"
      height="11"
      rx="2.6"
      stroke="#C5C5C7"
      strokeWidth="1.6"
    />
    <path
      d="M1 9.2a6 6 0 0 0 12 0M7 15.2V19"
      stroke="#C5C5C7"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const SendArrow = () => (
  <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden>
    <path
      d="M7 14.5v-12M2 7l5-5 5 5"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function InputBar({ typedValue, isMeTyping }: InputBarProps) {
  const hasText = typedValue.length > 0;
  return (
    <div
      data-testid="imessage-input"
      className="w-full flex items-end"
      style={{
        gap: 10,
        padding: `6px 16px 8px 12px`,
        backgroundColor: "rgba(255,255,255,0.93)",
        backdropFilter: "blur(25px)",
        WebkitBackdropFilter: "blur(25px)",
      }}
    >
      <div
        className="rounded-full flex items-center justify-center shrink-0"
        style={{ width: 34, height: 34, backgroundColor: "#E9E9EB" }}
      >
        <PlusIcon />
      </div>
      <div
        className="flex-1 flex items-center"
        style={{
          minHeight: 34,
          borderRadius: 17,
          border: "1px solid #D1D1D6",
          backgroundColor: "#FFFFFF",
          padding: "5px 6px 5px 12px",
        }}
      >
        <div
          className="flex-1 flex items-center overflow-hidden"
          style={{ minHeight: 22 }}
        >
          {hasText || isMeTyping ? (
            <span
              className="whitespace-pre"
              style={{
                fontSize: 17,
                lineHeight: "22px",
                color: "#000000",
                letterSpacing: "-0.2px",
              }}
            >
              {typedValue}
              <span className="imsg-caret" />
            </span>
          ) : (
            <span
              style={{
                fontSize: 17,
                color: "#C5C5C7",
                letterSpacing: "-0.2px",
              }}
            >
              iMessage
            </span>
          )}
        </div>
        {hasText ? (
          <div
            data-testid="imessage-send"
            className="rounded-full flex items-center justify-center shrink-0"
            style={{ width: 27, height: 27, backgroundColor: BLUE }}
          >
            <SendArrow />
          </div>
        ) : (
          <div
            className="shrink-0 flex items-center justify-center"
            style={{ width: 24, height: 24 }}
          >
            <MicIcon />
          </div>
        )}
      </div>
    </div>
  );
}

export const imessageSkin: SkinDefinition = {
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
