"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  KEYBOARD_HEIGHT,
  HOME_AREA_HEIGHT,
  SF_FONT_STACK,
} from "@/constants/device";

interface IOSKeyboardProps {
  isVisible: boolean;
  activeKey?: string;
  typedText?: string;
  isDarkMode?: boolean;
  returnLabel?: string;
  returnAccent?: string;
}

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["shift", "z", "x", "c", "v", "b", "n", "m", "backspace"],
];

const KEY_HEIGHT = 42;
const KEY_GAP = 6;
const ROW_GAP = 11;

// A few common next-word predictions so the right QuickType chip isn't just an
// echo of the typed word. Falls back to the capitalized form.
const COMMON_NEXT: Record<string, string> = {
  i: "I'm",
  im: "I'm",
  hey: "there",
  you: "your",
  to: "the",
  the: "best",
  what: "whatever",
  that: "the",
  so: "much",
  its: "it's",
  thanks: "thank",
  ok: "okay",
  lol: "haha",
  omg: "I",
  no: "way",
  yes: "please",
};

function quickType(lastWord: string): [string, string, string] {
  const lower = lastWord.toLowerCase();
  const cap = lastWord[0].toUpperCase() + lastWord.slice(1);
  const third = COMMON_NEXT[lower] ?? (cap !== lastWord ? cap : "I");
  return [`"${lastWord}"`, lastWord, third];
}

export default function IOSKeyboard({
  isVisible,
  activeKey,
  typedText = "",
  isDarkMode = false,
  returnLabel = "return",
  returnAccent,
}: IOSKeyboardProps) {
  const theme = isDarkMode
    ? {
        bg: "rgba(33,33,33,0.92)",
        key: "#6B6B6D",
        special: "#464649",
        text: "#FFFFFF",
        shadow: "0 1px 0 rgba(0,0,0,0.55)",
        pop: "#6B6B6D",
        suggestion: "#FFFFFF",
        divider: "rgba(255,255,255,0.16)",
        pill: "rgba(255,255,255,0.20)",
      }
    : {
        bg: "rgba(209,212,217,0.92)",
        key: "#FFFFFF",
        special: "#AEB3BE",
        text: "#000000",
        shadow: "0 1px 0 #898A8D",
        pop: "#FFFFFF",
        suggestion: "#000000",
        divider: "rgba(0,0,0,0.16)",
        pill: "rgba(0,0,0,0.09)",
      };

  // QuickType bar: the left chip is the literal you typed (in quotes — iOS's
  // "keep what I typed" option), the middle is the candidate that inserts on
  // space (highlighted), and the right is a distinct prediction.
  const lastWord = typedText.split(/\s+/).filter(Boolean).pop() ?? "";
  const suggestions = lastWord ? quickType(lastWord) : ["", "", ""];

  const keyLabel = (key: string) => {
    if (key === "shift") return <ShiftIcon color={theme.text} />;
    if (key === "backspace") return <BackspaceIcon color={theme.text} />;
    return key;
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          data-testid="ios-keyboard"
          initial={{ y: KEYBOARD_HEIGHT }}
          animate={{ y: 0 }}
          exit={{ y: KEYBOARD_HEIGHT }}
          transition={{ type: "spring", damping: 30, stiffness: 320 }}
          className="absolute bottom-0 left-0 right-0 z-[110] select-none"
          style={{
            height: KEYBOARD_HEIGHT,
            backgroundColor: theme.bg,
            backdropFilter: "blur(40px)",
            WebkitBackdropFilter: "blur(40px)",
            fontFamily: SF_FONT_STACK,
            paddingLeft: 3,
            paddingRight: 3,
          }}
        >
          {/* QuickType bar */}
          <div
            className="flex items-center"
            style={{ height: 44, marginTop: 2 }}
          >
            {suggestions.map((s, i) => {
              // iOS suppresses the divider lines that flank the highlighted
              // (middle) candidate, so only show a divider when neither side
              // is the highlighted chip.
              const showDivider = i > 0 && i !== 1 && i - 1 !== 1;
              const highlighted = i === 1 && !!s;
              return (
                <React.Fragment key={i}>
                  {showDivider && (
                    <div
                      style={{
                        width: 0.5,
                        height: 24,
                        backgroundColor: theme.divider,
                      }}
                    />
                  )}
                  <div className="flex-1 flex justify-center overflow-hidden">
                    <span
                      className="text-center overflow-hidden whitespace-nowrap"
                      style={{
                        fontSize: 16.5,
                        color: theme.suggestion,
                        padding: highlighted ? "3px 14px" : "0 6px",
                        borderRadius: highlighted ? 13 : 0,
                        backgroundColor: highlighted
                          ? theme.pill
                          : "transparent",
                      }}
                    >
                      {s}
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Letter rows */}
          <div
            className="flex flex-col"
            style={{ gap: ROW_GAP, paddingTop: 4 }}
          >
            {ROWS.map((row, rowIndex) => (
              <div
                key={rowIndex}
                className="flex justify-center"
                style={{ gap: KEY_GAP, padding: rowIndex === 1 ? "0 20px" : 0 }}
              >
                {row.map((key) => {
                  const isSpecial = key === "shift" || key === "backspace";
                  const isActive =
                    !!activeKey && activeKey.toLowerCase() === key;
                  return (
                    <div
                      key={key}
                      className="relative flex items-center justify-center"
                      style={{
                        height: KEY_HEIGHT,
                        flex: isSpecial ? 1.3 : 1,
                        borderRadius: 5,
                        backgroundColor:
                          isActive && !isSpecial
                            ? theme.pop
                            : isSpecial
                              ? theme.special
                              : theme.key,
                        boxShadow: theme.shadow,
                        color: theme.text,
                        fontSize: isSpecial ? 17 : 23.5,
                        fontWeight: 400,
                      }}
                    >
                      {keyLabel(key)}
                      {/* key-press balloon */}
                      {isActive && !isSpecial && (
                        <div
                          className="absolute flex items-start justify-center pointer-events-none z-50"
                          style={{
                            top: -58,
                            width: 62,
                            height: 102,
                            left: "50%",
                            transform: "translateX(-50%)",
                          }}
                        >
                          <svg
                            width="62"
                            height="102"
                            viewBox="0 0 62 102"
                            className="absolute inset-0"
                            style={{
                              filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.35))",
                            }}
                            aria-hidden
                          >
                            <path
                              d="M10 10 a10 10 0 0 1 10-10 h22 a10 10 0 0 1 10 10 v34 a10 10 0 0 1-3.5 7.6 l-2.5 2.1 a9 9 0 0 0-3 6.8 V92 a6 6 0 0 1-6 6 h-12 a6 6 0 0 1-6-6 V60.5 a9 9 0 0 0-3-6.8 l-2.5-2.1 A10 10 0 0 1 10 44 Z"
                              fill={theme.pop}
                            />
                          </svg>
                          <span
                            className="relative"
                            style={{
                              fontSize: 34,
                              color: theme.text,
                              marginTop: 5,
                            }}
                          >
                            {key}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Bottom row: 123 / space / return */}
            <div className="flex justify-center" style={{ gap: KEY_GAP }}>
              <div
                className="flex items-center justify-center"
                style={{
                  height: KEY_HEIGHT,
                  flex: 1.3,
                  borderRadius: 5,
                  backgroundColor: theme.special,
                  boxShadow: theme.shadow,
                  color: theme.text,
                  fontSize: 16.5,
                }}
              >
                123
              </div>
              <div
                className="flex items-center justify-center"
                style={{
                  height: KEY_HEIGHT,
                  flex: 5,
                  borderRadius: 5,
                  backgroundColor:
                    activeKey === " " || activeKey === "space"
                      ? theme.special
                      : theme.key,
                  boxShadow: theme.shadow,
                  color: theme.text,
                  fontSize: 16.5,
                }}
              >
                space
              </div>
              <div
                className="flex items-center justify-center"
                style={{
                  height: KEY_HEIGHT,
                  flex: 1.3,
                  borderRadius: 5,
                  backgroundColor: returnAccent ?? theme.special,
                  boxShadow: theme.shadow,
                  color: returnAccent ? "#FFFFFF" : theme.text,
                  fontSize: 16.5,
                }}
              >
                {returnLabel}
              </div>
            </div>
          </div>

          {/* Globe + dictation in the bottom safe area */}
          <div
            className="absolute left-0 right-0 flex items-center justify-between"
            style={{
              bottom: 0,
              height: HOME_AREA_HEIGHT + 14,
              padding: "0 38px 8px",
            }}
          >
            <GlobeIcon color={isDarkMode ? "#E5E5EA" : "#50555C"} />
            <DictationIcon color={isDarkMode ? "#E5E5EA" : "#50555C"} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const ShiftIcon = ({ color }: { color: string }) => (
  <svg width="20" height="18" viewBox="0 0 20 18" fill="none" aria-hidden>
    <path
      d="M10 1.2 2.2 9.4h4.3v6.4a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V9.4h4.3L10 1.2Z"
      stroke={color}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

const BackspaceIcon = ({ color }: { color: string }) => (
  <svg width="23" height="17" viewBox="0 0 23 17" fill="none" aria-hidden>
    <path
      d="M7.6 1h12.9a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H7.6a2 2 0 0 1-1.5-.67L1.3 9.9a2 2 0 0 1 0-2.8L6.1 1.7A2 2 0 0 1 7.6 1Z"
      stroke={color}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="m10.5 5.5 6 6m0-6-6 6"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

const GlobeIcon = ({ color }: { color: string }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden>
    <circle cx="13" cy="13" r="11" stroke={color} strokeWidth="1.5" />
    <path
      d="M2 13h22M13 2c-3.2 2.8-4.8 6.6-4.8 11S9.8 21.2 13 24c3.2-2.8 4.8-6.6 4.8-11S16.2 4.8 13 2Z"
      stroke={color}
      strokeWidth="1.5"
    />
  </svg>
);

const DictationIcon = ({ color }: { color: string }) => (
  <svg width="18" height="26" viewBox="0 0 18 26" fill="none" aria-hidden>
    <rect
      x="5.5"
      y="1"
      width="7"
      height="14"
      rx="3.5"
      stroke={color}
      strokeWidth="1.5"
    />
    <path
      d="M1.5 12a7.5 7.5 0 0 0 15 0M9 19.8V25"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);
