import { ComponentType } from "react";
import { ContactInfo, Message } from "@/types";

export interface HeaderProps {
  contact: ContactInfo;
  dark: boolean;
  /** The other party is currently typing — some apps surface this in the header */
  typing?: boolean;
}

export interface BubbleProps {
  message: Message;
  contact: ContactInfo;
  /** The local user (your name/avatar) — used by skins that label own messages */
  self: ContactInfo;
  dark: boolean;
  isMe: boolean;
  /** First message of a consecutive run from the same sender */
  first: boolean;
  /** Last message of a consecutive run from the same sender */
  last: boolean;
  /** The very last message in the transcript */
  isLastMessage: boolean;
  /** Render the delivery receipt below this bubble (skin decides the visual) */
  showReceipt: boolean;
}

export interface InputBarProps {
  dark: boolean;
  typedValue: string;
  isMeTyping: boolean;
  /** The conversation partner — some composers reference it (Discord's "Message @name") */
  contact: ContactInfo;
}

export interface TypingIndicatorProps {
  contact: ContactInfo;
  dark: boolean;
}

export interface SeparatorProps {
  dark: boolean;
  label?: string;
}

/**
 * A skin bundles every piece of app chrome needed to recreate one
 * messaging app. Register new apps in registry.tsx — nothing else in the
 * engine needs to change.
 */
export interface SkinDefinition {
  /** Font stack the real app renders with on iOS */
  appFont: string;
  /** Total header height incl. status bar — the transcript scrolls beneath it */
  headerHeight: number;
  /** Color behind the input bar & bottom safe area */
  inputBarBackground: string;
  Header: ComponentType<HeaderProps>;
  Bubble: ComponentType<BubbleProps>;
  InputBar: ComponentType<InputBarProps>;
  TypingIndicator: ComponentType<TypingIndicatorProps>;
  DaySeparator?: ComponentType<SeparatorProps>;
  /** Full-bleed chat wallpaper (e.g. WhatsApp's doodle pattern) */
  Background?: ComponentType<{ dark: boolean }>;
  keyboard: {
    returnLabel: string;
    /** Accent color when the return key is actionable (e.g. Instagram's blue "send") */
    returnAccent?: string;
  };
}
