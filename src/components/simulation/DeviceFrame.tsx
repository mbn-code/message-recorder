'use client';

import React, { ReactNode, useState, useEffect } from 'react';
import { useSkin } from '@/context/SkinContext';
import { Wifi, Signal } from 'lucide-react';

interface DeviceFrameProps {
  children: ReactNode;
  isRecording?: boolean;
}

export default function DeviceFrame({ children, isRecording = false }: DeviceFrameProps) {
  const { config } = useSkin();
  const [time, setTime] = useState('9:41');
  const isDarkMode = config.colors.background === '#000000';

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      }).split(' ')[0];
      setTime(timeStr);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Exact 9:16 Ratio for TikTok (e.g., 450x800)
  const screenWidth = 450;
  const screenHeight = 800;

  return (
    <div 
      className={`relative mx-auto transition-all duration-500 ${
        isRecording 
          ? 'rounded-0 border-0 shadow-none' 
          : 'rounded-[60px] border-[12px] border-[#1a1a1a] shadow-[0_0_0_2px_#333,0_20px_50px_rgba(0,0,0,0.3)]'
      }`}
      style={{ 
        width: isRecording ? `${screenWidth}px` : `${screenWidth + 24}px`, 
        height: isRecording ? `${screenHeight}px` : `${screenHeight + 24}px`,
        overflow: 'hidden'
      }}
    >
      {/* Dynamic Island */}
      {!isRecording && (
        <div className="absolute top-[12px] left-1/2 -translate-x-1/2 w-[120px] h-[35px] bg-black rounded-[20px] z-50 flex items-center justify-end pr-4">
          <div className="w-2.5 h-2.5 rounded-full bg-[#0a0a0a] shadow-[inset_0_1px_2px_rgba(255,255,255,0.1)] mr-1"></div>
        </div>
      )}

      {/* Status Bar */}
      <div className={`absolute top-0 left-0 right-0 h-[44px] flex justify-between items-end px-8 pb-1.5 z-40 ${isDarkMode ? 'text-white' : 'text-black'}`}>
        <span className="text-[15px] font-semibold tracking-tight leading-none ml-2">{time}</span>
        <div className="flex items-center gap-1.5 mb-[1px] mr-2">
          <Signal size={16} strokeWidth={2.5} />
          <span className="text-[13px] font-semibold leading-none">5G</span>
          <Wifi size={16} strokeWidth={2.5} />
          <div className="relative w-[25px] h-[12px] ml-0.5">
            <div className={`absolute inset-0 border rounded-[3px] ${isDarkMode ? 'border-white/30' : 'border-black/30'}`}></div>
            <div className={`absolute top-0.5 left-0.5 bottom-0.5 right-[3px] rounded-[1px] ${isDarkMode ? 'bg-white' : 'bg-black'}`}></div>
            <div className={`absolute top-1 -right-[3px] w-[2px] h-1 rounded-r-full ${isDarkMode ? 'bg-white/30' : 'bg-black/30'}`}></div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div 
        className="w-full h-full pt-[44px] pb-[34px] relative"
        style={{ backgroundColor: config.colors.background }}
      >
        {children}
      </div>

      {/* Home Indicator */}
      <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 w-[134px] h-[5px] rounded-full z-50 ${isDarkMode ? 'bg-white/30' : 'bg-black/20'}`}></div>
      
      {/* Screen Reflection & Glass Shine (Only when not recording for realism) */}
      {!isRecording && (
        <>
          <div className="absolute inset-0 pointer-events-none z-[100] bg-gradient-to-tr from-white/10 via-transparent to-transparent opacity-20"></div>
          <div className="absolute top-0 left-0 w-full h-[10%] pointer-events-none z-[100] bg-gradient-to-b from-white/5 to-transparent"></div>
        </>
      )}
    </div>
  );
}
