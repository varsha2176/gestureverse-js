'use client';

import { useEffect, useRef, useState } from 'react';
import GestureDetector from '@/components/GestureDetector';
import EffectsCanvas from '@/components/EffectsCanvas';
import { Results } from '@mediapipe/hands';

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentMode, setCurrentMode] = useState(2);
  const [isLoading, setIsLoading] = useState(true);
  const [handsResults, setHandsResults] = useState<Results | null>(null);

  const modes = {
    0: "Plasma Field",
    1: "ASCII Art Live",
    2: "Rainbow ASCII",
    3: "Vortex Dimension",
    4: "Wireframe Reality",
    5: "Particle Universe",
    6: "Neon Dot Matrix",
    7: "Quantum Line World",
    8: "Digital Glitch",
    9: "Matrix Rain",
    10: "Crystal Hologram"
  };

  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            setIsLoading(false);
          };
        }
      } catch (err) {
        console.error('Camera access denied:', err);
        alert('Please allow camera access to use GestureVerse');
      }
    };

    initCamera();

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'r') {
        console.log('Reset effects');
      }
    };

    window.addEventListener('keypress', handleKeyPress);

    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 mx-auto mb-4"></div>
            <p className="text-xl text-white">Loading GestureVerse...</p>
            <p className="text-sm text-gray-400 mt-2">Initializing camera and hand tracking...</p>
          </div>
        </div>
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="hidden"
      />

      <GestureDetector
        videoElement={videoRef.current}
        onGestureChange={setCurrentMode}
        onHandsDetected={setHandsResults}
      />

      <EffectsCanvas
        videoElement={videoRef.current}
        currentMode={currentMode}
        handsResults={handsResults}
      />

      {/* Top Labels */}
      <div className="absolute top-4 left-4 bg-black/80 border-2 border-green-500 px-4 py-2 rounded z-10">
        <h2 className="text-green-500 font-bold text-lg">ORIGINAL CAMERA</h2>
        <p className="text-green-300 text-sm">Hand Tracking Active</p>
      </div>

      <div className="absolute top-4 right-4 bg-black/80 border-2 border-orange-500 px-4 py-2 rounded z-10">
        <h2 className="text-orange-500 font-bold text-lg">EFFECT MODE</h2>
        <p className="text-yellow-400 text-lg font-semibold">{modes[currentMode as keyof typeof modes]}</p>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/80 px-6 py-3 rounded z-10">
        <p className="text-gray-300 text-sm text-center">
          Use hand gestures to change visual effects | Press R to reset
        </p>
      </div>

      {/* Gesture Guide */}
      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/90 border border-gray-700 px-3 py-2 rounded text-xs max-h-[80vh] overflow-y-auto z-10">
        <h3 className="text-white font-bold mb-2">Gestures:</h3>
        <div className="space-y-1 text-gray-300">
          <p>👐 Two Hands Open → Plasma Field</p>
          <p>🤲 Hands Together → ASCII Art</p>
          <p>✋ Open Palm (5) → Rainbow ASCII</p>
          <p>✊ Fist (0) → Vortex</p>
          <p>🤘 Thumb+Index+Pinky → Wireframe</p>
          <p>🤟 Index+Middle+Ring → Particles</p>
          <p>✌️ Peace Sign → Neon Dots</p>
          <p>☝️ Point Up → Quantum Lines</p>
          <p>🤙 Shaka → Glitch</p>
          <p>🤏 Pinky Only → Matrix Rain</p>
          <p>👌 OK Sign → Crystal</p>
        </div>
      </div>
    </main>
  );
}