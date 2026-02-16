'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSkin } from '@/context/SkinContext';
import { Message, SimulationScript } from '@/types';

import ChatWindow from './ChatWindow';
import DeviceFrame from './DeviceFrame';
import IOSKeyboard from './IOSKeyboard';

interface SimulationEngineProps {
  script: SimulationScript;
  onComplete?: () => void;
  isRunning: boolean;
  onReset?: () => void;
  isRecording?: boolean;
}

export default function SimulationEngine({ 
  script, 
  onComplete, 
  isRunning, 
  onReset,
  isRecording = false
}: SimulationEngineProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingSender, setTypingSender] = useState<'me' | 'them' | undefined>(undefined);
  const [meTypingContent, setMeTypingContent] = useState('');
  const [typingDuration, setTypingDuration] = useState(0);
  const [activeKey, setActiveKey] = useState<string | undefined>(undefined);
  const [currentIndex, setCurrentIndex] = useState(0);

  const reset = useCallback(() => {
    setMessages([]);
    setIsTyping(false);
    setTypingSender(undefined);
    setMeTypingContent('');
    setTypingDuration(0);
    setActiveKey(undefined);
    setCurrentIndex(0);
    onReset?.();
  }, [onReset]);

  // Handle activeKey during typing
  useEffect(() => {
    if (isTyping && typingSender === 'me' && meTypingContent && typingDuration) {
      const charCount = meTypingContent.length;
      const interval = typingDuration / (charCount + 5);
      
      let currentPos = 0;
      const timer = setInterval(() => {
        if (currentPos < charCount) {
          const char = meTypingContent[currentPos];
          setActiveKey(char === ' ' ? 'space' : char);
          
          // Clear active key shortly after showing it
          setTimeout(() => setActiveKey(undefined), interval * 0.8);
          
          currentPos++;
        } else {
          clearInterval(timer);
        }
      }, interval);

      return () => clearInterval(timer);
    } else {
      setActiveKey(undefined);
    }
  }, [isTyping, typingSender, meTypingContent, typingDuration]);

  useEffect(() => {
    if (!isRunning) {
      reset();
      return;
    }

    if (currentIndex >= script.items.length) {
      const completionTimer = setTimeout(() => {
        onComplete?.();
      }, 4000); // Wait longer at the end to show "Seen"
      return () => clearTimeout(completionTimer);
    }

    const item = script.items[currentIndex];

    const timer = setTimeout(() => {
      switch (item.type) {
        case 'message':
          setIsTyping(false);
          setMeTypingContent('');
          setMessages(prev => [...prev, {
            id: Math.random().toString(36).substr(2, 9),
            sender: item.sender!,
            content: item.content!,
            timestamp: new Date().toISOString(),
            status: item.sender === 'me' ? 'delivered' : undefined
          }]);
          setCurrentIndex(prev => prev + 1);
          break;

        case 'typing':
          setIsTyping(true);
          setTypingSender(item.sender);
          const duration = item.duration || 1500;
          setTypingDuration(duration);
          
          if (item.sender === 'me') {
            const nextItem = script.items[currentIndex + 1];
            if (nextItem && nextItem.type === 'message' && nextItem.sender === 'me') {
              setMeTypingContent(nextItem.content || '');
            }
          }

          setTimeout(() => {
            setCurrentIndex(prev => prev + 1);
          }, duration);
          break;

        case 'delay':
          setCurrentIndex(prev => prev + 1);
          break;
      }
    }, item.type === 'message' ? 500 : (item.type === 'delay' ? (item.duration || 1000) : 0));

    return () => clearTimeout(timer);
  }, [isRunning, currentIndex, script.items, onComplete, reset]);

  const isKeyboardVisible = isTyping && typingSender === 'me';
  const { config } = useSkin();
  const isDarkMode = config.colors.background === '#000000';

  return (
    <div className={`relative flex items-center justify-center min-h-screen py-10 overflow-hidden ${isRecording ? 'bg-black' : 'bg-[#f0f0f0]'}`}>
      <DeviceFrame isRecording={isRecording}>
        <ChatWindow 
          messages={messages} 
          isTyping={isTyping} 
          typingSender={typingSender}
          meTypingContent={meTypingContent}
          typingDuration={typingDuration}
          isKeyboardVisible={isKeyboardVisible}
        />
        <IOSKeyboard 
          isVisible={isKeyboardVisible} 
          activeKey={activeKey}
          isDarkMode={isDarkMode}
        />
      </DeviceFrame>
    </div>
  );
}
