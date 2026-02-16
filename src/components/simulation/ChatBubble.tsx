'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useSkin } from '@/context/SkinContext';
import { Message } from '@/types';

interface ChatBubbleProps {
  message: Message;
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const { skin, config } = useSkin();
  const isMe = message.sender === 'me';
  const isDarkMode = config.colors.background === '#000000';

  const variants = {
    initial: { opacity: 0, scale: 0.95, y: 5 },
    animate: { opacity: 1, scale: 1, y: 0 },
  };

  const formatContent = (content: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return content.split(urlRegex).map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <span key={i} className={isMe ? 'text-white underline underline-offset-2 opacity-90' : 'text-[#0095F6]'}>
            {part}
          </span>
        );
      }
      return part;
    });
  };

  if (skin === 'discord') {
    return (
      <motion.div 
        variants={variants}
        initial="initial"
        animate="animate"
        className="flex gap-4 px-4 py-1 hover:bg-[#2e3035] transition-colors"
      >
        <div className={`w-10 h-10 rounded-full flex-shrink-0 bg-gray-600 flex items-center justify-center text-white text-xs`}>
          {isMe ? 'R' : 'J'}
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-medium text-white text-sm">{isMe ? 'Romeo' : 'Juliet'}</span>
            <span className="text-[10px] text-[#949ba4] pt-0.5">Today at 9:41 PM</span>
          </div>
          <p className="text-[#dbdee1] text-[15px] leading-tight">{formatContent(message.content)}</p>
        </div>
      </motion.div>
    );
  }

  if (skin === 'instagram') {
    return (
      <motion.div
        variants={variants}
        initial="initial"
        animate="animate"
        className={`flex w-full mb-[2px] px-4 ${isMe ? 'justify-end' : 'justify-start items-end gap-2'}`}
      >
        {!isMe && (
          <div className="w-[28px] h-[28px] rounded-full bg-gray-200 overflow-hidden shrink-0 mb-[2px]">
            <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop" alt="avatar" className="w-full h-full object-cover" />
          </div>
        )}
        
        <div
          style={{
            backgroundColor: isMe ? '#3797F0' : (isDarkMode ? '#262626' : '#EFEFEF'),
            color: '#FFFFFF',
            borderRadius: '22px',
            borderBottomRightRadius: isMe ? '4px' : '22px',
            borderBottomLeftRadius: !isMe ? '4px' : '22px',
          }}
          className={`max-w-[75%] px-4 py-[10px] text-[15px] leading-[1.2] relative font-normal overflow-wrap-anywhere shadow-[0_1px_2px_rgba(0,0,0,0.1)]`}
        >
          <div className={!isMe && !isDarkMode ? 'text-black' : 'text-white'}>
            {formatContent(message.content)}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      className={`flex w-full mb-1.5 px-4 ${isMe ? 'justify-end' : 'justify-start items-end gap-2'}`}
    >
      <div
        style={{
          backgroundColor: isMe ? config.colors.bubbleMe : config.colors.bubbleThem,
          color: isMe ? config.colors.bubbleTextMe : config.colors.bubbleTextThem,
          borderRadius: config.borderRadius,
          borderBottomRightRadius: isMe && (skin === 'imessage' || skin === 'messenger') ? '4px' : config.borderRadius,
          borderBottomLeftRadius: !isMe && (skin === 'imessage' || skin === 'messenger') ? '4px' : config.borderRadius,
        }}
        className={`max-w-[75%] px-4 py-2.5 text-[15px] leading-[1.3] relative shadow-sm font-normal overflow-wrap-anywhere`}
      >
        {formatContent(message.content)}
        {isMe && message.status === 'delivered' && skin === 'imessage' && (
          <div className="absolute -bottom-5 right-0 text-[11px] text-[#8e8e93]">Delivered</div>
        )}
      </div>
    </motion.div>
  );
}
