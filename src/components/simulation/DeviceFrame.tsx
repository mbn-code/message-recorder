"use client";

import React, { ReactNode, useState, useEffect } from "react";
import { useSkin } from "@/context/SkinContext";
import {
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  STATUS_BAR_HEIGHT,
  ISLAND_WIDTH,
  ISLAND_HEIGHT,
  ISLAND_TOP,
  SF_FONT_STACK,
} from "@/constants/device";

interface DeviceFrameProps {
  children: ReactNode;
  isRecording?: boolean;
}

/*
 * iOS 17 status bar glyphs. These are redrawn vectors matching the SF
 * Symbols Apple composites into the status bar (cellular bars, wifi,
 * battery) at their real point sizes.
 */
const CellularIcon = ({ color }: { color: string }) => (
  <svg
    width="19.2"
    height="12.2"
    viewBox="0 0 19.2 12.2"
    fill={color}
    aria-hidden
  >
    <rect x="0" y="7.4" width="3.7" height="4.8" rx="1.1" />
    <rect x="5.15" y="4.9" width="3.7" height="7.3" rx="1.1" />
    <rect x="10.3" y="2.4" width="3.7" height="9.8" rx="1.1" />
    <rect x="15.45" y="0" width="3.7" height="12.2" rx="1.1" />
  </svg>
);

const WifiIcon = ({ color }: { color: string }) => (
  <svg
    width="17.1"
    height="12.2"
    viewBox="0 0 17.1 12.2"
    fill="none"
    aria-hidden
  >
    <path
      d="M1.4 4.2 a 10.4 10.4 0 0 1 14.3 0"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M4.4 7.35 a 6 6 0 0 1 8.3 0"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="8.55" cy="10.5" r="1.7" fill={color} />
  </svg>
);

const BatteryIcon = ({ color }: { color: string }) => (
  <svg width="27.5" height="13" viewBox="0 0 27.5 13" fill="none" aria-hidden>
    <rect
      x="0.5"
      y="0.5"
      width="24"
      height="12"
      rx="3.8"
      stroke={color}
      opacity="0.35"
    />
    <path
      d="M26 4.78 V 8.34 C26.81 8 27.33 7.21 27.33 6.56 C27.33 5.91 26.81 5.12 26 4.78"
      fill={color}
      opacity="0.4"
    />
    <rect x="2" y="2" width="17.5" height="9" rx="2.3" fill={color} />
  </svg>
);

function StatusBar({
  light,
  isRecording,
}: {
  light: boolean;
  isRecording: boolean;
}) {
  const [time, setTime] = useState("9:41");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now
        .toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
        .split(" ")[0];
      setTime(timeStr);
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const color = light ? "#FFFFFF" : "#000000";
  const earWidth = (SCREEN_WIDTH - ISLAND_WIDTH) / 2;

  return (
    <div
      data-testid="status-bar"
      className="absolute top-0 left-0 right-0 z-[120] flex pointer-events-none"
      style={{ height: STATUS_BAR_HEIGHT, fontFamily: SF_FONT_STACK }}
    >
      {/* Left ear: clock. While iOS screen-records, the clock gets a red capsule. */}
      <div
        className="flex items-center justify-center"
        style={{ width: earWidth, paddingTop: 1 }}
      >
        <span
          data-testid="status-time"
          style={{
            color: isRecording ? "#FFFFFF" : color,
            fontSize: 17,
            fontWeight: 600,
            letterSpacing: "-0.3px",
            fontVariantNumeric: "proportional-nums",
            lineHeight: "22px",
            // systemRed is appearance-aware: #FF3B30 in light status bars
            // (e.g. iMessage), #FF453A in dark ones (e.g. Instagram).
            backgroundColor: isRecording
              ? light
                ? "#FF453A"
                : "#FF3B30"
              : "transparent",
            borderRadius: 12,
            padding: isRecording ? "0 9px" : "0",
          }}
        >
          {time}
        </span>
      </div>
      {/* Island gap */}
      <div style={{ width: ISLAND_WIDTH }} />
      {/* Right ear: cellular / wifi / battery */}
      <div
        className="flex items-center justify-center"
        style={{ width: earWidth, gap: 7, paddingTop: 1 }}
      >
        <CellularIcon color={color} />
        <WifiIcon color={color} />
        <BatteryIcon color={color} />
      </div>
    </div>
  );
}

export default function DeviceFrame({
  children,
  isRecording = false,
}: DeviceFrameProps) {
  const { config } = useSkin();
  const lightStatusBar = config.dark;

  return (
    <div
      className="relative transition-all duration-500"
      style={{
        width: isRecording ? SCREEN_WIDTH : SCREEN_WIDTH + 36,
        height: isRecording ? SCREEN_HEIGHT : SCREEN_HEIGHT + 36,
        borderRadius: isRecording ? 0 : 71,
        padding: isRecording ? 0 : 18,
        background: isRecording
          ? "transparent"
          : "linear-gradient(145deg, #3d3f43 0%, #17181a 30%, #232529 70%, #4a4c50 100%)",
        boxShadow: isRecording
          ? "none"
          : "0 0 0 1.5px #5d5f63, 0 30px 60px rgba(0,0,0,0.45), 0 10px 20px rgba(0,0,0,0.3)",
      }}
    >
      {/* Screen */}
      <div
        data-testid="device-screen"
        className="relative overflow-hidden"
        style={{
          width: SCREEN_WIDTH,
          height: SCREEN_HEIGHT,
          borderRadius: isRecording ? 0 : 55,
          backgroundColor: config.colors.background,
          fontFamily: SF_FONT_STACK,
        }}
      >
        {/* App content occupies the full screen; app chrome extends under the status bar exactly like UIKit */}
        <div className="absolute inset-0">{children}</div>

        <StatusBar light={lightStatusBar} isRecording={isRecording} />

        {/* Dynamic Island — physical cutout, only visible on the framed device, never in a screen capture */}
        {!isRecording && (
          <div
            data-testid="dynamic-island"
            className="absolute left-1/2 -translate-x-1/2 bg-black z-[130] flex items-center"
            style={{
              top: ISLAND_TOP,
              width: ISLAND_WIDTH,
              height: ISLAND_HEIGHT,
              borderRadius: ISLAND_HEIGHT / 2,
            }}
          >
            {/* camera lens glint */}
            <div
              className="absolute rounded-full"
              style={{
                right: 11,
                width: 11,
                height: 11,
                background:
                  "radial-gradient(circle at 35% 35%, #1d2c45 0%, #0a0f1c 45%, #000 80%)",
              }}
            />
          </div>
        )}

        {/* Home indicator */}
        <div
          data-testid="home-indicator"
          className="absolute left-1/2 -translate-x-1/2 z-[130] rounded-full"
          style={{
            bottom: 8,
            width: 139,
            height: 5,
            backgroundColor: lightStatusBar
              ? "rgba(255,255,255,0.8)"
              : "rgba(0,0,0,0.85)",
          }}
        />
      </div>
    </div>
  );
}
