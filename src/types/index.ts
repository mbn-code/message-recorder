export type Skin = 'imessage' | 'instagram' | 'messenger' | 'discord' | 'tiktok';

export interface Message {
  id: string;
  sender: 'me' | 'them';
  content: string;
  timestamp: string; // Changed to string for JSON compatibility
  status?: 'delivered' | 'read' | 'seen';
}

export type ScriptItem = 'message' | 'typing' | 'delay';

export interface ScriptItemData {
  type: ScriptItem;
  sender?: 'me' | 'them';
  content?: string;
  duration?: number;
}

export interface SimulationScript {
  id: string;
  name: string;
  skin: Skin;
  items: ScriptItemData[];
}
