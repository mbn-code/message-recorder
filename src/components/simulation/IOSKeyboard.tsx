'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Delete } from 'lucide-react';

interface IOSKeyboardProps {
  isVisible: boolean;
  activeKey?: string;
  isDarkMode?: boolean;
}

export default function IOSKeyboard({ isVisible, activeKey, isDarkMode = true }: IOSKeyboardProps) {
  const rows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'backspace'],
    ['123', 'emoji', 'space', 'return']
  ];

  const getKeyLabel = (key: string) => {
    if (key === 'shift') return <ShiftIcon />;
    if (key === 'backspace') return <Delete size={22} strokeWidth={1.5} />;
    if (key === 'emoji') return <Globe size={22} strokeWidth={1.5} />;
    if (key === 'space') return 'space';
    if (key === 'return') return 'return';
    return key;
  };

  const isSpecialKey = (key: string) => ['shift', 'backspace', '123', 'emoji', 'return'].includes(key);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 300 }}
          animate={{ y: 0 }}
          exit={{ y: 300 }}
          transition={{ type: 'spring', damping: 28, stiffness: 220 }}
          className={`absolute bottom-0 left-0 right-0 z-[110] pb-[34px] pt-2 px-1.5 select-none ${
            isDarkMode ? 'bg-[#151515]/85' : 'bg-[#d1d3d9]/85'
          } backdrop-blur-[30px] shadow-[0_-1px_0_rgba(255,255,255,0.1)]`}
        >
          {/* Predictive Text Bar */}
          <div className={`flex h-[42px] mb-2 px-4 gap-4 items-center justify-between ${isDarkMode ? 'text-white border-b border-white/5' : 'text-black border-b border-black/5'}`}>
            <div className="flex-1 text-center font-normal text-[16px] opacity-90">{activeKey ? 'the' : ''}</div>
            <div className={`w-[0.5px] h-[22px] ${isDarkMode ? 'bg-white/20' : 'bg-black/20'}`}></div>
            <div className="flex-1 text-center font-normal text-[16px] opacity-90">{activeKey ? activeKey : ''}</div>
            <div className={`w-[0.5px] h-[22px] ${isDarkMode ? 'bg-white/20' : 'bg-black/20'}`}></div>
            <div className="flex-1 text-center font-normal text-[16px] opacity-90">{activeKey ? 'and' : ''}</div>
          </div>

          <div className="flex flex-col gap-[14px] pt-1">
            {rows.map((row, rowIndex) => (
              <div key={rowIndex} className={`flex justify-center gap-[6px] ${rowIndex === 1 ? 'px-[20px]' : ''}`}>
                {row.map((key) => {
                  const isActive = activeKey?.toUpperCase() === key.toUpperCase();
                  
                  return (
                    <div
                      key={key}
                      className={`relative flex items-center justify-center rounded-[6px] transition-all duration-75 ${
                        key === 'space' ? 'flex-[5]' : 
                        key === 'return' || key === '123' ? 'flex-[1.5]' :
                        key === 'shift' || key === 'backspace' ? 'flex-[1.25]' :
                        'flex-1'
                      } ${
                        isActive 
                          ? (isDarkMode ? 'bg-[#acacb0]' : 'bg-[#8b8d91]') 
                          : (key === 'return' 
                              ? (isDarkMode ? 'bg-[#0095F6]' : 'bg-[#0095F6]')
                              : (isSpecialKey(key) 
                                  ? (isDarkMode ? 'bg-[#3a3a3c]' : 'bg-[#adb4b9]') 
                                  : (isDarkMode ? 'bg-[#636366]' : 'bg-white')))
                      } ${
                        isDarkMode ? 'text-white shadow-[0_1px_0_rgba(0,0,0,0.3)]' : 'text-black shadow-[0_1px_0_rgba(0,0,0,0.2)]'
                      }`}
                      style={{ 
                        height: '46px',
                        fontSize: isSpecialKey(key) ? '16px' : '22px',
                        fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif'
                      }}
                    >
                      {getKeyLabel(key)}
                      
                      {/* Key Pop-up Effect */}
                      {isActive && !isSpecialKey(key) && (
                        <div className={`absolute -top-[54px] left-1/2 -translate-x-1/2 w-[54px] h-[70px] rounded-[10px] flex items-center justify-center text-[34px] font-light pointer-events-none z-50 ${
                          isDarkMode ? 'bg-[#636366] text-white' : 'bg-white text-black'
                        } shadow-[0_8px_20px_rgba(0,0,0,0.3)] border ${isDarkMode ? 'border-white/10' : 'border-black/5'}`}>
                          <div className="mb-2">{key}</div>
                          <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[12px] ${
                            isDarkMode ? 'border-t-[#636366]' : 'border-t-white'
                          }`}></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const ShiftIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l8 8h-5v10h-6v-10h-5l8-8z" />
  </svg>
);
