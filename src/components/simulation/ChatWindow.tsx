"use client";

import React, { useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useSkin } from "@/context/SkinContext";
import { ContactInfo, Message } from "@/types";
import { SKIN_REGISTRY } from "@/components/skins/registry";
import { HOME_AREA_HEIGHT, KEYBOARD_HEIGHT } from "@/constants/device";

interface ChatWindowProps {
  messages: Message[];
  contact: ContactInfo;
  self: ContactInfo;
  isTyping: boolean;
  typingSender?: "me" | "them";
  /** Progressively-typed composer text, owned by the engine (single source) */
  composerText?: string;
  isKeyboardVisible?: boolean;
}

export default function ChatWindow({
  messages,
  contact,
  self,
  isTyping,
  typingSender,
  composerText = "",
  isKeyboardVisible = false,
}: ChatWindowProps) {
  const { skin, config } = useSkin();
  const def = SKIN_REGISTRY[skin];
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // True while an in-flight ease-to-bottom owns the scroll position, so the
  // ResizeObserver pin can't snap underneath it.
  const animatingRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  // Ease the newest content up to the bottom edge the way UIScrollView does
  // when a message lands — a quick start that gently settles — instead of
  // teleporting the transcript. Re-reads the target every frame because the
  // bubble's entrance spring is still growing the content underneath us.
  const scrollToBottom = useCallback((smooth: boolean) => {
    const sc = scrollRef.current;
    if (!sc) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const target = sc.scrollHeight - sc.clientHeight;
    const start = sc.scrollTop;
    if (!smooth || target <= 0 || Math.abs(target - start) < 1) {
      if (target > 0) sc.scrollTop = target;
      animatingRef.current = false;
      rafRef.current = null;
      return;
    }
    // claim the scroll before the ResizeObserver can fire on this same frame
    animatingRef.current = true;
    const dist = target - start;
    const dur = Math.min(150 + Math.abs(dist) * 0.7, 480);
    const t0 = performance.now();
    const step = (now: number) => {
      const el = scrollRef.current;
      if (!el) {
        animatingRef.current = false;
        rafRef.current = null;
        return;
      }
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const tgt = el.scrollHeight - el.clientHeight;
      el.scrollTop = start + (tgt - start) * eased;
      if (p < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        el.scrollTop = el.scrollHeight - el.clientHeight;
        animatingRef.current = false;
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  // A new bubble or the typing indicator landing → ease to the bottom. Runs in
  // a layout effect so it claims `animatingRef` before the ResizeObserver's
  // pre-paint callback can snap-pin and steal the animation.
  useLayoutEffect(() => {
    scrollToBottom(true);
  }, [messages.length, isTyping, typingSender, scrollToBottom]);

  // Continuous layout changes — the keyboard sliding in, the safe area
  // collapsing, the composer growing to a second line — should keep the
  // transcript glued to the bottom each frame, but must yield to an in-flight
  // ease so the two don't fight.
  useEffect(() => {
    const sc = scrollRef.current;
    if (!sc) return;
    const pin = () => {
      if (!animatingRef.current) sc.scrollTop = sc.scrollHeight;
    };
    pin();
    const ro = new ResizeObserver(pin);
    ro.observe(sc); // viewport shrinks when the keyboard/safe-area animates
    if (contentRef.current) ro.observe(contentRef.current);
    return () => ro.disconnect();
  }, [isKeyboardVisible, composerText]);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const themIsTyping = isTyping && typingSender === "them";

  // The receipt belongs under the last message YOU sent and stays there even
  // after they reply below it — so track that index, not the global last.
  let lastMeIndex = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].sender === "me") {
      lastMeIndex = i;
      break;
    }
  }

  return (
    <div
      className="relative h-full overflow-hidden"
      style={{
        fontFamily: def.appFont,
        backgroundColor: config.colors.background,
      }}
    >
      {def.Background && <def.Background dark={config.dark} />}

      <div className="relative z-[1] flex flex-col h-full">
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto no-scrollbar flex flex-col"
          style={{ paddingTop: def.headerHeight }}
        >
          {/* margin-top:auto anchors a short transcript to the bottom — the
              way every chat app sits its first messages just above the
              composer with empty space under the header, not stacked at top */}
          <div
            ref={contentRef}
            style={{ marginTop: "auto", paddingBottom: 10 }}
          >
            {messages.length > 0 && def.DaySeparator && (
              <def.DaySeparator dark={config.dark} />
            )}

            {messages.map((msg, index) => {
              const prev = messages[index - 1];
              const next = messages[index + 1];
              const first = !prev || prev.sender !== msg.sender;
              // A typing bubble from "them" visually continues their group
              const last =
                (!next || next.sender !== msg.sender) &&
                !(
                  msg.sender === "them" &&
                  themIsTyping &&
                  index === messages.length - 1
                );
              const isLastMessage = index === messages.length - 1;

              return (
                <def.Bubble
                  key={msg.id}
                  message={msg}
                  contact={contact}
                  self={self}
                  dark={config.dark}
                  isMe={msg.sender === "me"}
                  first={first}
                  last={last}
                  isLastMessage={isLastMessage}
                  showReceipt={index === lastMeIndex}
                />
              );
            })}

            {themIsTyping && (
              <def.TypingIndicator contact={contact} dark={config.dark} />
            )}
          </div>
        </div>

        <def.InputBar
          dark={config.dark}
          contact={contact}
          typedValue={composerText}
          isMeTyping={isTyping && typingSender === "me"}
        />

        {/* Bottom safe area — collapses when the keyboard slides in */}
        <motion.div
          initial={false}
          animate={{
            height: isKeyboardVisible ? KEYBOARD_HEIGHT : HOME_AREA_HEIGHT,
          }}
          transition={{ type: "spring", damping: 30, stiffness: 320 }}
          className="w-full shrink-0"
          style={{ backgroundColor: def.inputBarBackground }}
        />
      </div>

      <def.Header contact={contact} dark={config.dark} typing={themIsTyping} />
    </div>
  );
}
