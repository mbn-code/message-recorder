"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSkin } from "@/context/SkinContext";
import SimulationEngine from "@/components/simulation/SimulationEngine";
import { useMediaRecorder } from "@/hooks/useMediaRecorder";
import { Skin, SimulationScript } from "@/types";
import {
  Play,
  RotateCcw,
  Download,
  Video,
  Instagram,
  MessageCircle,
  MessageSquare,
  Phone,
  Upload,
  FileJson,
  X,
  type LucideIcon,
} from "lucide-react";
import birthdayPanicScript from "@/scripts/birthday-panic.json";
import wrongNumberScript from "@/scripts/wrong-number.json";
import catDadScript from "@/scripts/cat-dad.json";
import exAt2amScript from "@/scripts/ex-at-2am.json";
import sundayShiftScript from "@/scripts/sunday-shift.json";
import insidePackageScript from "@/scripts/inside-package.json";
import { motion, AnimatePresence } from "framer-motion";

// Bundled story library — selectable via the panel or ?script=<id>
const SCRIPT_LIBRARY: SimulationScript[] = [
  birthdayPanicScript,
  wrongNumberScript,
  catDadScript,
  exAt2amScript,
  sundayShiftScript,
  insidePackageScript,
] as SimulationScript[];

export default function Home() {
  const { skin, setSkin } = useSkin();
  const [isRunning, setIsRunning] = useState(false);
  const [instantPreview, setInstantPreview] = useState(false);
  const [keyboardPreview, setKeyboardPreview] = useState(false);
  const [recordingPreview, setRecordingPreview] = useState(false);
  const [themTypingPreview, setThemTypingPreview] = useState(false);
  const [captureZoom, setCaptureZoom] = useState(1);
  const [simDone, setSimDone] = useState(false);
  const [currentScript, setCurrentScript] = useState<SimulationScript>(
    birthdayPanicScript as SimulationScript,
  );

  // Deterministic deep-link for visual validation:
  // /?skin=imessage&autorun=1&instant=1
  // One-shot URL → state sync on mount; the URL can't change without a
  // full navigation, so the cascading-render concern doesn't apply.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const skinParam = params.get("skin") as Skin | null;
    if (skinParam) setSkin(skinParam);
    if (params.get("instant") === "1") setInstantPreview(true);
    if (params.get("kb") === "1") setKeyboardPreview(true);
    if (params.get("rec") === "1") setRecordingPreview(true);
    if (params.get("they") === "1") setThemTypingPreview(true);
    const applyScript = (s: SimulationScript) => {
      setCurrentScript(s);
      if (!skinParam && s.skin) setSkin(s.skin);
    };
    const scriptId = params.get("script");
    if (scriptId) {
      const found = SCRIPT_LIBRARY.find((s) => s.id === scriptId);
      if (found) applyScript(found);
    }
    // Framework entry points for rendering an arbitrary script:
    //   • window.__SCRIPT__  — injected by the headless recorder (tools/record.mjs)
    //   • ?scriptUrl=<url>   — fetched at runtime (e.g. a hosted script JSON)
    const injected = (
      window as typeof window & { __SCRIPT__?: SimulationScript }
    ).__SCRIPT__;
    if (injected) applyScript(injected);
    const scriptUrl = params.get("scriptUrl");
    if (scriptUrl) {
      fetch(scriptUrl)
        .then((r) => r.json())
        .then((j: SimulationScript) => applyScript(j))
        .catch(() => {});
    }
    const zoomParam = parseFloat(params.get("zoom") ?? "");
    if (!Number.isNaN(zoomParam) && zoomParam > 0) setCaptureZoom(zoomParam);
    if (params.get("autorun") === "1") setIsRunning(true);
  }, [setSkin]);
  /* eslint-enable react-hooks/set-state-in-effect */
  const {
    recording,
    startRecording,
    stopRecording,
    downloadVideo,
    videoUrl,
    actualMimeType,
  } = useMediaRecorder();

  // Update skin whenever the script changes (deep-link ?skin= wins)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("skin")) return;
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
        } catch {
          alert("Invalid JSON file format.");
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
    } else if (recordingPreview) {
      // Capture mode: freeze on the final frame and flag completion so an
      // external recorder knows when to stop.
      setSimDone(true);
    } else {
      setIsRunning(false);
    }
  }, [recording, handleStopRecording, recordingPreview]);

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

  const skins: { id: Skin; icon: LucideIcon; label: string }[] = [
    { id: "imessage", icon: MessageCircle, label: "iMessage" },
    { id: "whatsapp", icon: Phone, label: "WhatsApp" },
    { id: "instagram", icon: Instagram, label: "Instagram" },
    { id: "messenger", icon: MessageSquare, label: "Messenger" },
    { id: "discord", icon: Video, label: "Discord" },
    { id: "tiktok", icon: Video, label: "TikTok" },
  ];

  // Capture layout: just the phone screen, flush at the origin, optionally
  // zoomed so an external recorder grabs native-resolution video
  // (zoom=3 → 1179×2556, the iPhone 15 Pro panel).
  if (recordingPreview) {
    return (
      <div className="bg-black w-fit h-fit" style={{ zoom: captureZoom }}>
        <SimulationEngine
          script={currentScript}
          isRunning={isRunning}
          onReset={handleReset}
          onComplete={onSimulationComplete}
          isRecording
          instant={instantPreview}
          forceTyping={keyboardPreview ? "Hey, what's up" : undefined}
          forceThemTyping={themTypingPreview}
        />
        {simDone && <div data-testid="sim-complete" className="hidden" />}
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Control Panel */}
      <AnimatePresence>
        {!recording && (
          <motion.div
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="w-80 bg-white border-r border-gray-200 p-6 flex flex-col gap-8 z-50 overflow-y-auto shrink-0 shadow-xl"
          >
            <div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">
                Message Simulator
              </h1>
              <p className="text-sm text-gray-500">
                JSON-Driven Correspondence
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                Script Configuration
              </h2>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-700">
                  <FileJson className="w-5 h-5 shrink-0" />
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-xs font-bold uppercase opacity-60">
                      Active Script
                    </span>
                    <span className="text-sm font-medium truncate">
                      {currentScript.name}
                    </span>
                  </div>
                </div>

                <label className="flex items-center justify-center gap-2 bg-gray-50 text-gray-700 border border-dashed border-gray-300 px-4 py-3 rounded-xl font-medium hover:bg-gray-100 transition-colors cursor-pointer">
                  <Upload className="w-5 h-5" />
                  Upload Script (JSON)
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                Override Skin
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {skins.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSkin(s.id)}
                    className={`flex flex-col items-center justify-center gap-2 px-2 py-3 rounded-xl transition-all border ${
                      skin === s.id
                        ? "bg-blue-50 text-blue-600 border-blue-200 shadow-sm"
                        : "bg-gray-50 text-gray-600 border-transparent hover:bg-gray-100"
                    }`}
                  >
                    <s.icon className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase">
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                Execution
              </h2>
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
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                Recording Output
              </h2>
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
                      Download{" "}
                      {actualMimeType.includes("mp4") ? "MP4" : "Video"}
                    </button>
                    {!actualMimeType.includes("mp4") && (
                      <p className="text-[10px] text-orange-600 font-medium px-2 leading-tight">
                        Note: Your browser recorded in WebM format. Premiere Pro
                        may require the free WebM plugin or a quick conversion
                        to MP4.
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
      <div
        className={`flex-1 relative overflow-hidden flex items-center justify-center transition-colors duration-500 ${recording ? "bg-black" : "bg-[#f0f0f0]"}`}
      >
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
            y: recording ? 0 : 0,
          }}
          transition={{ type: "spring", damping: 25, stiffness: 100 }}
        >
          <SimulationEngine
            script={currentScript}
            isRunning={isRunning}
            onReset={handleReset}
            onComplete={onSimulationComplete}
            isRecording={recording}
            instant={instantPreview}
            forceTyping={keyboardPreview ? "Hey, what's up" : undefined}
            forceThemTyping={themTypingPreview}
          />
        </motion.div>
      </div>
    </div>
  );
}
