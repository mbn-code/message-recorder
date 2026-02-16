import { Skin } from "@/types";

export interface SkinConfig {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    bubbleMe: string;
    bubbleThem: string;
    bubbleTextMe: string;
    bubbleTextThem: string;
    inputBackground: string;
    statusText: string;
  };
  fonts: {
    header: string;
    body: string;
  };
  borderRadius: string;
  avatarSize: string;
}

export const SKIN_CONFIGS: Record<Skin, SkinConfig> = {
  imessage: {
    name: "iMessage",
    colors: {
      primary: "#007AFF",
      secondary: "#34C759",
      background: "#FFFFFF",
      text: "#000000",
      bubbleMe: "#007AFF",
      bubbleThem: "#E9E9EB",
      bubbleTextMe: "#FFFFFF",
      bubbleTextThem: "#000000",
      inputBackground: "#F2F2F7",
      statusText: "#8E8E93",
    },
    fonts: {
      header: "Inter",
      body: "Inter",
    },
    borderRadius: "18px",
    avatarSize: "36px",
  },
  instagram: {
    name: "Instagram",
    colors: {
      primary: "#FFFFFF",
      secondary: "#0095F6",
      background: "#000000",
      text: "#FFFFFF",
      bubbleMe: "#3797F0",
      bubbleThem: "#262626",
      bubbleTextMe: "#FFFFFF",
      bubbleTextThem: "#FFFFFF",
      inputBackground: "#000000",
      statusText: "#A8A8A8",
    },
    fonts: {
      header: "Inter",
      body: "Inter",
    },
    borderRadius: "24px",
    avatarSize: "28px",
  },
  messenger: {
    name: "Messenger",
    colors: {
      primary: "#0084FF",
      secondary: "#00D2FF",
      background: "#FFFFFF",
      text: "#000000",
      bubbleMe: "#0084FF",
      bubbleThem: "#E4E6EB",
      bubbleTextMe: "#FFFFFF",
      bubbleTextThem: "#000000",
      inputBackground: "#F0F2F5",
      statusText: "#8E8E93",
    },
    fonts: {
      header: "Inter",
      body: "Inter",
    },
    borderRadius: "18px",
    avatarSize: "40px",
  },
  discord: {
    name: "Discord",
    colors: {
      primary: "#5865F2",
      secondary: "#3BA55D",
      background: "#313338",
      text: "#FFFFFF",
      bubbleMe: "transparent",
      bubbleThem: "transparent",
      bubbleTextMe: "#DBDEE1",
      bubbleTextThem: "#DBDEE1",
      inputBackground: "#383A40",
      statusText: "#949BA4",
    },
    fonts: {
      header: "Inter",
      body: "Inter",
    },
    borderRadius: "4px",
    avatarSize: "40px",
  },
  tiktok: {
    name: "TikTok",
    colors: {
      primary: "#FE2C55",
      secondary: "#25F4EE",
      background: "#FFFFFF",
      text: "#000000",
      bubbleMe: "#FE2C55",
      bubbleThem: "#F1F1F2",
      bubbleTextMe: "#FFFFFF",
      bubbleTextThem: "#000000",
      inputBackground: "#F1F1F2",
      statusText: "#8E8E93",
    },
    fonts: {
      header: "Inter",
      body: "Inter",
    },
    borderRadius: "12px",
    avatarSize: "40px",
  },
};
