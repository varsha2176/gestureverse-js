'use client';

import { useEffect, useRef } from 'react';
import { Hands, Results } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

interface GestureDetectorProps {
  videoElement: HTMLVideoElement | null;
  onGestureChange: (mode: number) => void;
  onHandsDetected: (results: Results) => void;
}

export default function GestureDetector({ videoElement, onGestureChange, onHandsDetected }: GestureDetectorProps) {
  const handsRef = useRef<Hands | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const gestureHistoryRef = useRef<number[]>([]);
  const lastModeChangeRef = useRef<number>(Date.now());
  const currentModeRef = useRef<number>(2);

  useEffect(() => {
    if (!videoElement) return;

    const hands = new Hands({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      }
    });

    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    hands.onResults(onResults);
    handsRef.current = hands;

    const camera = new Camera(videoElement, {
      onFrame: async () => {
        if (handsRef.current && videoElement) {
          await handsRef.current.send({ image: videoElement });
        }
      },
      width: 640,
      height: 480
    });

    camera.start();
    cameraRef.current = camera;

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
      if (handsRef.current) {
        handsRef.current.close();
      }
    };
  }, [videoElement]);

  const countFingersExtended = (landmarks: any) => {
    const fingers = [];
    const tips = [4, 8, 12, 16, 20];

    // Thumb - check if extended horizontally
    const thumbTip = landmarks[tips[0]];
    const thumbBase = landmarks[tips[0] - 2];
    fingers.push(Math.abs(thumbTip.x - thumbBase.x) > 0.05 ? 1 : 0);

    // Other fingers - check if extended vertically
    for (let i = 1; i < 5; i++) {
      const tip = landmarks[tips[i]];
      const pip = landmarks[tips[i] - 2];
      fingers.push(tip.y < pip.y - 0.03 ? 1 : 0);
    }

    return { fingers, count: fingers.reduce((a, b) => a + b, 0) };
  };

  const detectGesture = (results: Results): number | null => {
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      return null;
    }

    const numHands = results.multiHandLandmarks.length;

    // Two hands gestures
    if (numHands === 2) {
      const hand1 = countFingersExtended(results.multiHandLandmarks[0]);
      const hand2 = countFingersExtended(results.multiHandLandmarks[1]);

      // Two hands open (all fingers) -> Mode 0 (Plasma Field)
      if (hand1.count === 5 && hand2.count === 5) {
        return 0;
      }
      // Hands together (3+ fingers each) -> Mode 1 (ASCII Art)
      if (hand1.count >= 3 && hand2.count >= 3) {
        return 1;
      }
    }

    // Single hand gestures
    const hand = results.multiHandLandmarks[0];
    const { fingers, count } = countFingersExtended(hand);
    const [thumb, index, middle, ring, pinky] = fingers;

    // Fist (no fingers) -> Mode 3 (Vortex)
    if (count === 0) {
      return 3;
    }

    // One finger extended
    if (count === 1) {
      if (pinky === 1) return 9; // Pinky only -> Matrix Rain
      if (index === 1) return 7; // Index only -> Quantum Line
    }

    // Two fingers extended
    if (count === 2) {
      // Peace sign (index + middle) -> Mode 6 (Neon Dots)
      if (index === 1 && middle === 1) {
        return 6;
      }
      // Shaka (thumb + pinky) -> Mode 8 (Digital Glitch)
      if (thumb === 1 && pinky === 1) {
        return 8;
      }
      // OK sign (thumb + index close together) -> Mode 10 (Crystal)
      if (thumb === 1 && index === 1) {
        const thumbTip = hand[4];
        const indexTip = hand[8];
        const distance = Math.sqrt(
          Math.pow(thumbTip.x - indexTip.x, 2) + 
          Math.pow(thumbTip.y - indexTip.y, 2)
        );
        if (distance < 0.08) {
          return 10;
        }
      }
    }

    // Three fingers extended
    if (count === 3) {
      // Index + Middle + Ring -> Mode 5 (Particle Universe)
      if (index === 1 && middle === 1 && ring === 1) {
        return 5;
      }
      // Thumb + Index + Pinky (rock sign) -> Mode 4 (Wireframe)
      if (thumb === 1 && index === 1 && pinky === 1) {
        return 4;
      }
    }

    // Five fingers (open palm) -> Mode 2 (Rainbow ASCII)
    if (count === 5) {
      return 2;
    }

    return null;
  };

  const onResults = (results: Results) => {
    // Send results for drawing hands on canvas
    onHandsDetected(results);

    const detectedMode = detectGesture(results);

    if (detectedMode !== null) {
      gestureHistoryRef.current.push(detectedMode);
      if (gestureHistoryRef.current.length > 10) {
        gestureHistoryRef.current.shift();
      }

      if (gestureHistoryRef.current.length >= 6) {
        const counts = gestureHistoryRef.current.reduce((acc, val) => {
          acc[val] = (acc[val] || 0) + 1;
          return acc;
        }, {} as Record<number, number>);

        const entries = Object.entries(counts);
        if (entries.length > 0) {
          const mostCommon = entries.reduce((a, b) => 
            b[1] > a[1] ? b : a
          )[0];

          const mostCommonNum = Number(mostCommon);
          
          if (counts[mostCommonNum] >= 5) {
            const now = Date.now();
            if (now - lastModeChangeRef.current > 500) {
              if (currentModeRef.current !== mostCommonNum) {
                currentModeRef.current = mostCommonNum;
                onGestureChange(mostCommonNum);
                lastModeChangeRef.current = now;
                console.log('Mode changed to:', mostCommonNum);
              }
            }
          }
        }
      }
    }
  };

  return null;
}
