import { Skin, ContactInfo } from "@/types";
import { SF_FONT_STACK } from "@/constants/device";

export interface SkinConfig {
  name: string;
  /** Whether the app chrome is rendered in dark mode (drives status bar + keyboard appearance) */
  dark: boolean;
  colors: {
    background: string;
    bubbleMe: string;
    bubbleThem: string;
    bubbleTextMe: string;
    bubbleTextThem: string;
    statusText: string;
  };
  font: string;
}

// Presence is intentionally unset — each skin falls back to its app's
// native wording ("online", "Active now", …).
export const DEFAULT_CONTACT: ContactInfo = {
  name: "Juliet",
  username: "juliet_capulet",
};

// The local user, shown only where an app puts your own name/avatar on your
// messages (e.g. Discord). Scripts can override via `self`.
export const DEFAULT_SELF: ContactInfo = {
  name: "alex",
  username: "alex",
};

export const SKIN_CONFIGS: Record<Skin, SkinConfig> = {
  imessage: {
    name: "iMessage",
    dark: false,
    colors: {
      background: "#FFFFFF",
      bubbleMe: "#007AFF",
      bubbleThem: "#E9E9EB",
      bubbleTextMe: "#FFFFFF",
      bubbleTextThem: "#000000",
      statusText: "#8E8E93",
    },
    font: SF_FONT_STACK,
  },
  whatsapp: {
    name: "WhatsApp",
    dark: false,
    colors: {
      background: "#EFEAE2",
      bubbleMe: "#D9FDD3",
      bubbleThem: "#FFFFFF",
      bubbleTextMe: "#111B21",
      bubbleTextThem: "#111B21",
      statusText: "#667781",
    },
    font: SF_FONT_STACK,
  },
  instagram: {
    name: "Instagram",
    dark: true,
    colors: {
      background: "#000000",
      bubbleMe: "#3797F0",
      bubbleThem: "#262626",
      bubbleTextMe: "#FFFFFF",
      bubbleTextThem: "#FFFFFF",
      statusText: "#A8A8A8",
    },
    font: SF_FONT_STACK,
  },
  messenger: {
    name: "Messenger",
    dark: false,
    colors: {
      background: "#FFFFFF",
      bubbleMe: "#0084FF",
      bubbleThem: "#F0F0F0",
      bubbleTextMe: "#FFFFFF",
      bubbleTextThem: "#000000",
      statusText: "#8E8E93",
    },
    font: SF_FONT_STACK,
  },
  discord: {
    name: "Discord",
    dark: true,
    colors: {
      background: "#313338",
      bubbleMe: "transparent",
      bubbleThem: "transparent",
      bubbleTextMe: "#DBDEE1",
      bubbleTextThem: "#DBDEE1",
      statusText: "#949BA4",
    },
    font: `"gg sans", "Inter", ${SF_FONT_STACK}`,
  },
  tiktok: {
    name: "TikTok",
    dark: false,
    colors: {
      background: "#FFFFFF",
      bubbleMe: "#FE2C55",
      bubbleThem: "#F1F1F2",
      bubbleTextMe: "#FFFFFF",
      bubbleTextThem: "#161823",
      statusText: "#8E8E93",
    },
    font: SF_FONT_STACK,
  },
};
