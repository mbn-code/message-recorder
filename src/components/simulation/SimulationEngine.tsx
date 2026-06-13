"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSkin } from "@/context/SkinContext";
import { Message, SimulationScript } from "@/types";
import { DEFAULT_CONTACT, DEFAULT_SELF } from "@/constants/skins";
import { SKIN_REGISTRY } from "@/components/skins/registry";
import { clockNow } from "@/components/skins/shared";

import ChatWindow from "./ChatWindow";
import DeviceFrame from "./DeviceFrame";
import IOSKeyboard from "./IOSKeyboard";

/**
 * Per-keystroke gaps that read as a human at the keyboard rather than a
 * metronome: jittered intervals with a longer "think" pause after spaces and
 * sentence punctuation. Seeded from the text so re-recording the same script
 * yields the identical rhythm, and rescaled so the whole word still lands in
 * `totalMs` (the script's typing duration).
 */
function buildKeystrokeGaps(content: string, totalMs: number): number[] {
  const n = content.length;
  if (n === 0) return [];
  let seed = 0;
  for (let i = 0; i < n; i++) seed = (seed * 31 + content.charCodeAt(i)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  const raw: number[] = [];
  for (let i = 0; i < n; i++) {
    const ch = content[i];
    let g = 0.55 + rand() * 1.15; // base jitter 0.55–1.70×
    if (ch === " ") g += 0.4 + rand() * 0.7; // brief pause between words
    if (/[.,!?]/.test(ch)) g += 0.8 + rand() * 1.1; // longer think after punctuation
    raw.push(g);
  }
  const sum = raw.reduce((a, b) => a + b, 0);
  const scale = totalMs / sum;
  return raw.map((g) => g * scale);
}

interface SimulationEngineProps {
  script: SimulationScript;
  onComplete?: () => void;
  isRunning: boolean;
  onReset?: () => void;
  isRecording?: boolean;
  /** Render the full transcript immediately — used for deterministic visual validation */
  instant?: boolean;
  /** Freeze the sim mid-typing with this composer text — used for keyboard validation */
  forceTyping?: string;
  /** Freeze the sim with the contact typing — used for typing-indicator validation */
  forceThemTyping?: boolean;
}

export default function SimulationEngine({
  script,
  onComplete,
  isRunning,
  onReset,
  isRecording = false,
  instant = false,
  forceTyping,
  forceThemTyping = false,
}: SimulationEngineProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingSender, setTypingSender] = useState<"me" | "them" | undefined>(
    undefined,
  );
  const [meTypingContent, setMeTypingContent] = useState("");
  const [typingDuration, setTypingDuration] = useState(0);
  const [activeKey, setActiveKey] = useState<string | undefined>(undefined);
  // Single source of truth for the progressively-typed composer text; both the
  // composer and the keyboard's key highlight read from it, so they can never
  // drift out of sync the way two independent timers would.
  const [composerText, setComposerText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  const contact = script.contact ?? DEFAULT_CONTACT;
  const self = script.self ?? DEFAULT_SELF;

  const reset = useCallback(() => {
    setMessages([]);
    setIsTyping(false);
    setTypingSender(undefined);
    setMeTypingContent("");
    setTypingDuration(0);
    setActiveKey(undefined);
    setComposerText("");
    setCurrentIndex(0);
    onReset?.();
  }, [onReset]);

  // When the other person starts responding, the last message you sent has
  // just been read — flip its receipt from "Delivered" to "Read <time>", once.
  const markLastMeRead = useCallback(() => {
    setMessages((prev) => {
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].sender === "me") {
          if (prev[i].status === "read") return prev;
          const copy = prev.slice();
          copy[i] = { ...copy[i], status: "read", readAt: clockNow() };
          return copy;
        }
      }
      return prev;
    });
  }, []);

  // Drive the composer + on-screen keyboard while "me" is typing, one
  // character at a time on a human-irregular schedule.
  useEffect(() => {
    if (
      isTyping &&
      typingSender === "me" &&
      meTypingContent &&
      typingDuration
    ) {
      const content = meTypingContent;
      const gaps = buildKeystrokeGaps(content, typingDuration);
      const timers: ReturnType<typeof setTimeout>[] = [];
      let pos = 0;
      let alive = true;

      const step = () => {
        if (!alive || pos >= content.length) return;
        const char = content[pos];
        setActiveKey(char === " " ? "space" : char);
        setComposerText(content.substring(0, pos + 1));
        // Release the key partway through the gap, like a real keypress.
        timers.push(
          setTimeout(
            () => setActiveKey(undefined),
            Math.min(gaps[pos] * 0.55, 110),
          ),
        );
        pos++;
        if (pos < content.length) timers.push(setTimeout(step, gaps[pos]));
      };
      // lead-in before the first keystroke
      timers.push(setTimeout(step, gaps[0]));

      return () => {
        alive = false;
        timers.forEach(clearTimeout);
        setActiveKey(undefined);
      };
    } else {
      setActiveKey(undefined);
      if (!isTyping) setComposerText("");
    }
  }, [isTyping, typingSender, meTypingContent, typingDuration]);

  useEffect(() => {
    if (!isRunning) {
      reset();
      return;
    }

    if (instant || forceTyping || forceThemTyping) {
      if (instant) {
        setMessages(
          script.items
            .filter((i) => i.type === "message")
            .map((i, idx) => ({
              id: `instant-${idx}`,
              sender: i.sender!,
              content: i.content!,
              timestamp: new Date().toISOString(),
              status: i.sender === "me" ? ("delivered" as const) : undefined,
              reaction: i.reaction,
              preview: i.preview,
            })),
        );
      }
      if (forceTyping) {
        setIsTyping(true);
        setTypingSender("me");
        setMeTypingContent(forceTyping);
        setTypingDuration(forceTyping.length * 220);
      } else if (forceThemTyping) {
        setIsTyping(true);
        setTypingSender("them");
        setTypingDuration(60_000);
      }
      return;
    }

    if (currentIndex >= script.items.length) {
      const completionTimer = setTimeout(() => {
        onComplete?.();
      }, 4000); // Wait longer at the end to show the read receipt
      return () => clearTimeout(completionTimer);
    }

    const item = script.items[currentIndex];
    const advance = () => setCurrentIndex((prev) => prev + 1);

    // Every item arms exactly one timer, returned for cleanup, so
    // StrictMode's double-mounted effects can't double-step the script.
    switch (item.type) {
      case "message": {
        const fromMe = item.sender === "me";
        // A reply arriving means they've opened the thread — your previous
        // message reads as "Read" even if they never showed a typing bubble.
        if (!fromMe) markLastMeRead();
        // You control your own device, so your bubble lands almost instantly
        // after the send tap; their replies arrive on a looser, varied beat.
        const landDelay = fromMe
          ? 40 + Math.random() * 70
          : 240 + Math.random() * 520;
        const timer = setTimeout(() => {
          setIsTyping(false);
          setMeTypingContent("");
          setMessages((prev) => [
            ...prev,
            {
              id: Math.random().toString(36).substr(2, 9),
              sender: item.sender!,
              content: item.content!,
              timestamp: new Date().toISOString(),
              status: fromMe ? "delivered" : undefined,
              reaction: item.reaction,
              preview: item.preview,
            },
          ]);
          advance();
        }, landDelay);
        return () => clearTimeout(timer);
      }

      case "typing": {
        // Show the typing state immediately; advance when it has played out
        // Them starting to type means they've read your last message.
        if (item.sender === "them") markLastMeRead();
        setIsTyping(true);
        setTypingSender(item.sender);
        const duration = item.duration || 1500;
        setTypingDuration(duration);

        if (item.sender === "me") {
          const nextItem = script.items[currentIndex + 1];
          if (
            nextItem &&
            nextItem.type === "message" &&
            nextItem.sender === "me"
          ) {
            setMeTypingContent(nextItem.content || "");
          }
        }

        const timer = setTimeout(advance, duration);
        return () => clearTimeout(timer);
      }

      case "stop-typing": {
        // The "typing… then nothing" beat: dots vanish without a message
        setIsTyping(false);
        setTypingSender(undefined);
        setMeTypingContent("");
        const timer = setTimeout(advance, item.duration || 600);
        return () => clearTimeout(timer);
      }

      case "delay": {
        const timer = setTimeout(advance, item.duration || 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [
    isRunning,
    currentIndex,
    script.items,
    onComplete,
    reset,
    markLastMeRead,
    instant,
    forceTyping,
    forceThemTyping,
  ]);

  const isKeyboardVisible = isTyping && typingSender === "me";
  const { skin, config } = useSkin();
  const keyboardConfig = SKIN_REGISTRY[skin].keyboard;

  return (
    <div
      className={
        isRecording
          ? "relative w-fit h-fit bg-black"
          : "relative flex items-center justify-center py-10 overflow-hidden bg-[#f0f0f0]"
      }
    >
      <DeviceFrame isRecording={isRecording}>
        <ChatWindow
          messages={messages}
          contact={contact}
          self={self}
          isTyping={isTyping}
          typingSender={typingSender}
          composerText={composerText}
          isKeyboardVisible={isKeyboardVisible}
        />
        <IOSKeyboard
          isVisible={isKeyboardVisible}
          activeKey={activeKey}
          typedText={composerText}
          isDarkMode={config.dark}
          returnLabel={keyboardConfig.returnLabel}
          returnAccent={keyboardConfig.returnAccent}
        />
      </DeviceFrame>
    </div>
  );
}
