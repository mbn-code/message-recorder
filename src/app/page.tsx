'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSkin } from '@/context/SkinContext';
import SimulationEngine from '@/components/simulation/SimulationEngine';
import { useMediaRecorder } from '@/hooks/useMediaRecorder';
import { Skin, SimulationScript } from '@/types';
import { Play, RotateCcw, Download, Video, Instagram, MessageCircle, MessageSquare, Upload, FileJson, X } from 'lucide-react';
import birthdayPanicScript from '@/scripts/birthday-panic.json';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const { skin, setSkin } = useSkin();
  const [isRunning, setIsRunning] = useState(false);
  const [currentScript, setCurrentScript] = useState<SimulationScript>(birthdayPanicScript as SimulationScript);
  const { recording, startRecording, stopRecording, downloadVideo, videoUrl, actualMimeType } = useMediaRecorder();

  // Update skin whenever the script changes
  useEffect(() => {
    if (currentScript.skin) {
      setSkin(currentScript.skin);
    }
  }, [currentScript, setSkin]);

  const handleStart = () => {
    setIsRunning(true);
  };

  const handleReset = useCallback(() => {
    setIsRunning(false);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          setCurrentScript(json as SimulationScript);
          setIsRunning(false);
        } catch (error) {
          alert('Invalid JSON file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleStopRecording = useCallback(() => {
    stopRecording();
    setIsRunning(false);
  }, [stopRecording]);

  const onSimulationComplete = useCallback(() => {
    if (recording) {
      handleStopRecording();
    } else {
      setIsRunning(false);
    }
  }, [recording, handleStopRecording]);

  const handleStartRecordingAndScript = async () => {
    try {
      await startRecording();
      // Brief delay to allow theater mode animation to complete
      setTimeout(() => {
        setIsRunning(true);
      }, 1000);
    } catch (err) {
      console.error("Recording start failed:", err);
    }
  };

  const skins: { id: Skin; icon: any; label: string }[] = [
    { id: 'imessage', icon: MessageCircle, label: 'iMessage' },
    { id: 'instagram', icon: Instagram, label: 'Instagram' },
    { id: 'messenger', icon: MessageSquare, label: 'Messenger' },
    { id: 'discord', icon: Video, label: 'Discord' },
    { id: 'tiktok', icon: Video, label: 'TikTok' },
  ];

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Control Panel */}
      <AnimatePresence>
        {!recording && (
          <motion.div 
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-80 bg-white border-r border-gray-200 p-6 flex flex-col gap-8 z-50 overflow-y-auto shrink-0 shadow-xl"
          >
            <div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">Message Simulator</h1>
              <p className="text-sm text-gray-500">JSON-Driven Correspondence</p>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Script Configuration</h2>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-700">
                  <FileJson className="w-5 h-5 shrink-0" />
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-xs font-bold uppercase opacity-60">Active Script</span>
                    <span className="text-sm font-medium truncate">{currentScript.name}</span>
                  </div>
                </div>
                
                <label className="flex items-center justify-center gap-2 bg-gray-50 text-gray-700 border border-dashed border-gray-300 px-4 py-3 rounded-xl font-medium hover:bg-gray-100 transition-colors cursor-pointer">
                  <Upload className="w-5 h-5" />
                  Upload Script (JSON)
                  <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Override Skin</h2>
              <div className="grid grid-cols-2 gap-2">
                {skins.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSkin(s.id)}
                    className={`flex flex-col items-center justify-center gap-2 px-2 py-3 rounded-xl transition-all border ${
                      skin === s.id 
                        ? 'bg-blue-50 text-blue-600 border-blue-200 shadow-sm' 
                        : 'bg-gray-50 text-gray-600 border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <s.icon className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Execution</h2>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleStart}
                  disabled={isRunning}
                  className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Test Script (No Recording)
                </button>
                <button
                  onClick={handleReset}
                  className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-4 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="space-y-4 mt-auto">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Recording Output</h2>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleStartRecordingAndScript}
                  className="flex items-center justify-center gap-2 bg-red-50 text-red-600 border border-red-100 px-4 py-3 rounded-xl font-bold hover:bg-red-100 transition-colors shadow-sm"
                >
                  <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse" />
                  Record Simulation
                </button>
                
                {videoUrl && (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={downloadVideo}
                      className="flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-3 rounded-xl font-bold hover:bg-green-700 transition-colors shadow-sm"
                    >
                      <Download className="w-5 h-5" />
                      Download {actualMimeType.includes('mp4') ? 'MP4' : 'Video'}
                    </button>
                    {!actualMimeType.includes('mp4') && (
                      <p className="text-[10px] text-orange-600 font-medium px-2 leading-tight">
                        Note: Your browser recorded in WebM format. Premiere Pro may require the free WebM plugin or a quick conversion to MP4.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simulation Area */}
      <div className={`flex-1 relative overflow-hidden flex items-center justify-center transition-colors duration-500 ${recording ? 'bg-black' : 'bg-[#f0f0f0]'}`}>
         {recording && (
           <button 
            onClick={handleStopRecording}
            className="absolute top-10 right-10 z-[200] bg-red-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center gap-2 font-bold"
           >
             <X className="w-6 h-6" />
             Stop Recording
           </button>
         )}
         
         <motion.div
          animate={{ 
            scale: recording ? 1.25 : 1,
            y: recording ? 0 : 0
          }}
          transition={{ type: 'spring', damping: 25, stiffness: 100 }}
         >
          <SimulationEngine 
              script={currentScript} 
              isRunning={isRunning}
              onReset={handleReset}
              onComplete={onSimulationComplete}
              isRecording={recording}
            />
         </motion.div>
      </div>
    </div>
  );
}
