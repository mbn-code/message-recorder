'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Skin } from '@/types';
import { SKIN_CONFIGS, SkinConfig } from '@/constants/skins';

interface SkinContextType {
  skin: Skin;
  setSkin: (skin: Skin) => void;
  config: SkinConfig;
}

const SkinContext = createContext<SkinContextType | undefined>(undefined);

export function SkinProvider({ children }: { children: ReactNode }) {
  const [skin, setSkin] = useState<Skin>('imessage');

  const value = {
    skin,
    setSkin,
    config: SKIN_CONFIGS[skin],
  };

  return <SkinContext.Provider value={value}>{children}</SkinContext.Provider>;
}

export function useSkin() {
  const context = useContext(SkinContext);
  if (context === undefined) {
    throw new Error('useSkin must be used within a SkinProvider');
  }
  return context;
}
