'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useSkin } from '@/context/SkinContext';
import { Message } from '@/types';
import ChatBubble from './ChatBubble';
import { motion } from 'framer-motion';
import { ChevronLeft, Phone, Video, Mic, Image as ImageIcon, Search, Menu } from 'lucide-react';

interface ChatWindowProps {
  messages: Message[];
  isTyping: boolean;
  typingSender?: 'me' | 'them';
  meTypingContent?: string;
  typingDuration?: number;
  isKeyboardVisible?: boolean;
}

export default function ChatWindow({ 
  messages, 
  isTyping, 
  typingSender, 
  meTypingContent, 
  typingDuration,
  isKeyboardVisible = false
}: ChatWindowProps) {
  const { skin, config } = useSkin();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [typedValue, setTypedValue] = useState('');
  const isDarkMode = config.colors.background === '#000000';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Handle auto-typing for "me"
  useEffect(() => {
    if (isTyping && typingSender === 'me' && meTypingContent && typingDuration) {
      setTypedValue('');
      const charCount = meTypingContent.length;
      const interval = typingDuration / (charCount + 5);
      
      let currentPos = 0;
      const timer = setInterval(() => {
        if (currentPos < charCount) {
          setTypedValue(meTypingContent.substring(0, currentPos + 1));
          currentPos++;
        } else {
          clearInterval(timer);
        }
      }, interval);

      return () => clearInterval(timer);
    } else if (!isTyping) {
      setTypedValue('');
    }
  }, [isTyping, typingSender, meTypingContent, typingDuration]);

  const renderHeader = () => {
    if (skin === 'instagram') {
      return (
        <div className={`h-[95px] border-b ${isDarkMode ? 'border-[#262626] bg-black text-white' : 'border-gray-100 bg-white text-black'} flex flex-col justify-end pb-2 sticky top-0 z-10 shrink-0 px-4`}>
          <div className="flex items-center justify-between w-full mb-1">
            <div className="flex items-center gap-2">
              <div className="flex items-center cursor-pointer p-2 -ml-2">
                <svg aria-label="Back" fill="currentColor" height="24" role="img" viewBox="0 0 24 24" width="24">
                  <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="2.909" x2="22.001" y1="12.004" y2="12.004"></line>
                  <polyline fill="none" points="9.276 4.726 2.001 12.004 9.276 19.274" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></polyline>
                </svg>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-[32px] h-[32px] rounded-full bg-gray-200 overflow-hidden ring-[0.5px] ring-white/10">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop" alt="avatar" className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col -gap-1">
                    <h2 className="text-[16px] font-bold leading-tight tracking-tight flex items-center gap-1">
                      Juliet 🎧
                    </h2>
                    <span className={`text-[12px] ${isDarkMode ? 'text-[#a8a8a8]' : 'text-gray-500'} font-normal leading-tight`}>juliet_capulet</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-5 pr-1">
              <Phone className="w-[24px] h-[24px]" strokeWidth={2} />
              <Video className="w-[26px] h-[26px]" strokeWidth={2} />
              <div className="cursor-pointer">
                <svg aria-label="Conversation information" fill="currentColor" height="24" role="img" viewBox="0 0 24 24" width="24">
                  <circle cx="12.001" cy="12.005" fill="none" r="10.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></circle>
                  <circle cx="11.819" cy="7.709" r="1.25"></circle>
                  <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="10.569" x2="13.432" y1="16.777" y2="16.777"></line>
                  <polyline fill="none" points="10.569 11.05 12 11.05 12 16.777" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></polyline>
                </svg>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`h-14 border-b ${isDarkMode ? 'border-[#262626] bg-black text-white' : 'border-gray-100 bg-white text-black'} flex items-center justify-between px-4 sticky top-0 z-10 shrink-0`}>
         <div className="flex items-center gap-3">
          <ChevronLeft className="w-6 h-6" />
          <div className="w-8 h-8 rounded-full bg-gray-200" />
          <span className="font-semibold text-[15px]">User</span>
        </div>
      </div>
    );
  };

  const renderInput = () => {
    if (skin === 'instagram') {
      const isMeTyping = isTyping && typingSender === 'me';
      const hasContent = isMeTyping || typedValue !== '';
      
      return (
        <div className={`px-4 py-4 ${isDarkMode ? 'bg-black' : 'bg-white'} shrink-0 min-h-[70px] flex items-center`}>
          <div className={`w-full min-h-[44px] ${isDarkMode ? 'bg-black border-[#363636]' : 'bg-white border-gray-200'} border rounded-[22px] flex items-center px-3 gap-3 py-1`}>
            <div className="w-[32px] h-[32px] bg-[#3797f0] rounded-full flex items-center justify-center text-white shrink-0">
              <CameraIcon className="w-5 h-5 fill-current" />
            </div>
            
            <div className="flex-1 relative min-h-[32px] flex items-center overflow-hidden py-1">
              {isMeTyping || typedValue ? (
                <div className={`${isDarkMode ? 'text-white' : 'text-black'} text-[15px] flex items-center overflow-hidden`}>
                  <span className="whitespace-pre">{typedValue}</span>
                  <span className="w-[1.5px] h-[18px] bg-[#0095F6] ml-[1px] animate-pulse shrink-0"></span>
                </div>
              ) : (
                <div className={`${isDarkMode ? 'text-[#a8a8a8]' : 'text-[#8e8e93]'} text-[15px]`}>Message...</div>
              )}
            </div>
            
            <div className={`flex items-center gap-3 shrink-0 ${isDarkMode ? 'text-white' : 'text-black'}`}>
              {hasContent ? (
                <button className="text-[#0095F6] font-bold text-[15px] px-2 hover:opacity-70 transition-opacity">
                  Send
                </button>
              ) : (
                <div className="flex items-center gap-3 px-1">
                  <div className="cursor-pointer">
                    <svg aria-label="Voice Clip" fill="currentColor" height="24" role="img" viewBox="0 0 24 24" width="24">
                      <path d="M19.5 10.671v.897a7.5 7.5 0 0 1-15 0v-.897" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                      <line fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" x1="12" x2="12" y1="19.068" y2="22"></line>
                      <line fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" x1="8.706" x2="15.104" y1="22" y2="22"></line>
                      <path d="M12 15.745a4 4 0 0 1-4-4V6a4 4 0 0 1 8 0v5.745a4 4 0 0 1-4 4Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                  <div className="cursor-pointer">
                    <svg aria-label="Add Photo or Video" fill="currentColor" height="24" role="img" viewBox="0 0 24 24" width="24">
                      <path d="M6.549 5.013A1.557 1.557 0 1 0 8.106 6.57a1.557 1.557 0 0 0-1.557-1.557Z" fillRule="evenodd"></path>
                      <path d="m2 18.605 3.901-3.9a.908.908 0 0 1 1.284 0l2.807 2.806a.908.908 0 0 0 1.283 0l5.534-5.534a.908.908 0 0 1 1.283 0l3.905 3.905" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2"></path>
                      <path d="M18.44 2.004A3.56 3.56 0 0 1 22 5.564h0v12.873a3.56 3.56 0 0 1-3.56 3.56H5.568a3.56 3.56 0 0 1-3.56-3.56V5.563a3.56 3.56 0 0 1 3.56-3.56Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                  <div className="cursor-pointer">
                    <svg aria-label="Choose a GIF or sticker" fill="currentColor" height="24" role="img" viewBox="0 0 24 24" width="24">
                      <path d="M13.11 22H7.416A5.417 5.417 0 0 1 2 16.583V7.417A5.417 5.417 0 0 1 7.417 2h9.166A5.417 5.417 0 0 1 22 7.417v5.836a2.083 2.083 0 0 1-.626 1.488l-6.808 6.664A2.083 2.083 0 0 1 13.11 22Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                      <circle cx="8.238" cy="9.943" r="1.335"></circle>
                      <circle cx="15.762" cy="9.943" r="1.335"></circle>
                      <path d="M15.174 15.23a4.887 4.887 0 0 1-6.937-.301" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                      <path d="M22 10.833v1.629a1.25 1.25 0 0 1-1.25 1.25h-1.79a5.417 5.417 0 0 0-5.417 5.417v1.62a1.25 1.25 0 0 1-1.25 1.25H9.897" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`px-3 py-2 ${isDarkMode ? 'bg-black' : 'bg-white'} flex items-center gap-3 shrink-0`}>
        <div className={`flex-1 h-9 ${isDarkMode ? 'bg-[#121212]' : 'bg-[#f0f2f5]'} rounded-full px-4 flex items-center text-gray-500 text-[15px]`}>
          Aa
        </div>
      </div>
    );
  };

  return (
    <div className={`flex flex-col h-full relative overflow-hidden ${isDarkMode ? 'bg-black' : 'bg-white'}`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      {renderHeader()}
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto pt-2 flex flex-col scroll-smooth pb-4 no-scrollbar"
      >
        {messages.map((msg, index) => {
          const showDate = index === 0;
          const isLastMessage = index === messages.length - 1;
          
          return (
            <React.Fragment key={msg.id}>
              {skin === 'instagram' && showDate && (
                <div className="w-full flex justify-center py-6">
                  <span className={`text-[12px] ${isDarkMode ? 'text-[#a8a8a8]' : 'text-[#8e8e93]'} font-medium tracking-tight`}>Sun 9:02 PM</span>
                </div>
              )}
              <ChatBubble message={msg} />
              {skin === 'instagram' && isLastMessage && msg.sender === 'me' && !isTyping && (
                <div className="w-full flex justify-end px-4 mt-1">
                  <span className={`text-[11px] ${isDarkMode ? 'text-[#a8a8a8]' : 'text-gray-500'}`}>Seen</span>
                </div>
              )}
            </React.Fragment>
          );
        })}
        {isTyping && typingSender === 'them' && (
          <div className="px-4 py-2 flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gray-200 overflow-hidden shrink-0 self-end mb-1">
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop" alt="avatar" className="w-full h-full object-cover" />
            </div>
            <div className={`${isDarkMode ? 'bg-[#262626]' : 'bg-[#efefef]'} px-4 py-3 rounded-[24px] w-fit flex gap-1.5 items-center`}>
              <span className={`w-1.5 h-1.5 ${isDarkMode ? 'bg-[#a8a8a8]' : 'bg-gray-400'} rounded-full animate-bounce`}></span>
              <span className={`w-1.5 h-1.5 ${isDarkMode ? 'bg-[#a8a8a8]' : 'bg-gray-400'} rounded-full animate-bounce [animation-delay:0.2s]`}></span>
              <span className={`w-1.5 h-1.5 ${isDarkMode ? 'bg-[#a8a8a8]' : 'bg-gray-400'} rounded-full animate-bounce [animation-delay:0.4s]`}></span>
            </div>
          </div>
        )}
      </div>

      {renderInput()}

      {/* Keyboard Spacer */}
      <motion.div 
        animate={{ height: isKeyboardVisible ? 290 : 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full shrink-0"
      />
    </div>
  );
}

const CameraIcon = ({ className }: { className?: string }) => (
  <svg aria-label="Camera" className={className} fill="currentColor" height="24" role="img" viewBox="0 0 24 24" width="24">
    <path d="M12 7a5 5 0 1 0 5 5 5 5 0 0 0-5-5Zm0 8a3 3 0 1 1 3-3 3.003 3.003 0 0 1-3 3Zm9.001-9h-3.193L17.2 4.4a1.01 1.01 0 0 0-.8-.4H7.599a1.009 1.009 0 0 0-.8.4L6.192 6H2.999a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h18.002a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3Zm1 13a1 1 0 0 1-1 1H2.999a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h3.193a1 1 0 0 0 .8-.4L7.599 6h8.802l.599 1.6a1 1 0 0 0 .8.4h3.193a1 1 0 0 1 1 1Z"></path>
  </svg>
);
