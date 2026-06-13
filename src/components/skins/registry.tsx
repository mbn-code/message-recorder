import { Skin } from "@/types";
import { SkinDefinition } from "./types";
import { imessageSkin } from "./imessage";
import { whatsappSkin } from "./whatsapp";
import { instagramSkin } from "./instagram";
import { messengerSkin } from "./messenger";
import { discordSkin } from "./discord";
import { tiktokSkin } from "./tiktok";

/**
 * Add a new app here: implement a SkinDefinition (see types.ts) and
 * register it — the engine, recorder and tests pick it up automatically.
 */
export const SKIN_REGISTRY: Record<Skin, SkinDefinition> = {
  imessage: imessageSkin,
  whatsapp: whatsappSkin,
  instagram: instagramSkin,
  messenger: messengerSkin,
  discord: discordSkin,
  tiktok: tiktokSkin,
};
