export type Skin =
  | "imessage"
  | "whatsapp"
  | "instagram"
  | "messenger"
  | "discord"
  | "tiktok";

/** iMessage-style tapback reactions, applied to a message by the other party */
export type Reaction =
  | "heart"
  | "like"
  | "dislike"
  | "haha"
  | "emphasize"
  | "question";

/** Explicit rich-link preview metadata so a card can match the real page
 *  instead of being inferred from the URL. */
export interface LinkPreview {
  title?: string;
  domain?: string;
  /** Hero image URL; when set the card shows a real photo instead of a glyph */
  image?: string;
  /** Override the inferred hero emoji when no image is provided */
  glyph?: string;
}

export interface Message {
  id: string;
  sender: "me" | "them";
  content: string;
  timestamp: string; // Changed to string for JSON compatibility
  status?: "delivered" | "read" | "seen";
  /** Clock string captured when the message flips to "read" (drives "Read 9:41 AM") */
  readAt?: string;
  /** A tapback reaction sitting on this bubble */
  reaction?: Reaction;
  /** Rich-link preview metadata for a URL message (iMessage card) */
  preview?: LinkPreview;
}

export interface ContactInfo {
  name: string;
  username?: string;
  avatarUrl?: string;
  /** Subtitle under the name where the app shows presence, e.g. "last seen today at 21:08" or "Active now" */
  presence?: string;
  verified?: boolean;
}

export type ScriptItem = "message" | "typing" | "stop-typing" | "delay";

export interface ScriptItemData {
  type: ScriptItem;
  sender?: "me" | "them";
  content?: string;
  /** ms — typing length, delay length, or stop-typing pause */
  duration?: number;
  /** A tapback to render on this message bubble */
  reaction?: Reaction;
  /** Rich-link preview metadata for a URL message */
  preview?: LinkPreview;
}

export interface SimulationScript {
  id: string;
  name: string;
  skin: Skin;
  contact?: ContactInfo;
  /** The local user's identity — used where an app labels your own messages
   *  with your name/avatar (Discord), unlike iMessage/WhatsApp which don't. */
  self?: ContactInfo;
  items: ScriptItemData[];
}
