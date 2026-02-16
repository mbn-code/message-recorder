'use client';

import { useState, useCallback, useRef } from 'react';

export function useMediaRecorder() {
  const [recording, setRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [actualMimeType, setActualMimeType] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      // Prioritize H.264/AVC which Premiere Pro loves. 
      // Most modern browsers on Windows/macOS now support video/mp4 with H.264.
      const types = [
        'video/mp4;codecs=avc1', // H.264 in MP4 container
        'video/mp4;codecs=h264', 
        'video/mp4',
        'video/webm;codecs=h264', // H.264 in WebM container (uncommon but compatible)
        'video/webm;codecs=vp9', 
        'video/webm'
      ];
      
      const supportedType = types.find(type => MediaRecorder.isTypeSupported(type)) || 'video/webm';
      setActualMimeType(supportedType);

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'browser',
          frameRate: { ideal: 60 },
        },
        audio: true
      });

      const recorder = new MediaRecorder(stream, {
        mimeType: supportedType,
        videoBitsPerSecond: 12000000 // Increased to 12Mbps for ultra-clear text
      });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: supportedType });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        chunksRef.current = [];
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch (err) {
      console.error("Error starting recording:", err);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  }, []);

  const downloadVideo = useCallback(() => {
    if (videoUrl) {
      // Determine extension based on actual used mimeType
      let extension = 'webm';
      if (actualMimeType.includes('mp4') || actualMimeType.includes('avc1') || actualMimeType.includes('h264')) {
        extension = 'mp4';
      }
      
      const a = document.createElement('a');
      a.href = videoUrl;
      a.download = `simulation-${Date.now()}.${extension}`;
      a.click();
    }
  }, [videoUrl, actualMimeType]);

  return {
    recording,
    videoUrl,
    startRecording,
    stopRecording,
    downloadVideo,
    actualMimeType
  };
}
