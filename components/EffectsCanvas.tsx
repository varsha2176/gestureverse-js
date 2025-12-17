'use client';

import { useEffect, useRef } from 'react';
import { Results } from '@mediapipe/hands';

interface EffectsCanvasProps {
  videoElement: HTMLVideoElement | null;
  currentMode: number;
  handsResults: Results | null;
}

export default function EffectsCanvas({ videoElement, currentMode, handsResults }: EffectsCanvasProps) {
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);
  const effectCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);
  const particlesRef = useRef<any[]>([]);
  const matrixColumnsRef = useRef<any[]>([]);
  const timeRef = useRef<number>(0);

  useEffect(() => {
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      timeRef.current += 0.016;

      if (!videoElement || !originalCanvasRef.current || !effectCanvasRef.current) return;
      
      const origCtx = originalCanvasRef.current.getContext('2d');
      const effectCtx = effectCanvasRef.current.getContext('2d');
      
      if (!origCtx || !effectCtx) return;

      const width = originalCanvasRef.current.width;
      const height = originalCanvasRef.current.height;

      // Draw original camera feed
      origCtx.save();
      origCtx.scale(-1, 1);
      origCtx.drawImage(videoElement, -width, 0, width, height);
      origCtx.restore();

      // Draw hand landmarks on original
      if (handsResults?.multiHandLandmarks) {
        for (const landmarks of handsResults.multiHandLandmarks) {
          drawHandLandmarks(origCtx, landmarks, width, height);
        }
      }

      // Draw effects on right canvas
      effectCtx.save();
      effectCtx.scale(-1, 1);
      effectCtx.drawImage(videoElement, -width, 0, width, height);
      effectCtx.restore();

      applyEffect(effectCtx, width, height, currentMode);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [videoElement, currentMode, handsResults]);

  const drawHandLandmarks = (ctx: CanvasRenderingContext2D, landmarks: any, width: number, height: number) => {
    // Draw connections
    const connections = [
      [0,1],[1,2],[2,3],[3,4], // Thumb
      [0,5],[5,6],[6,7],[7,8], // Index
      [0,9],[9,10],[10,11],[11,12], // Middle
      [0,13],[13,14],[14,15],[15,16], // Ring
      [0,17],[17,18],[18,19],[19,20], // Pinky
      [5,9],[9,13],[13,17] // Palm
    ];

    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;

    for (const [start, end] of connections) {
      const startLandmark = landmarks[start];
      const endLandmark = landmarks[end];
      
      ctx.beginPath();
      ctx.moveTo(width - startLandmark.x * width, startLandmark.y * height);
      ctx.lineTo(width - endLandmark.x * width, endLandmark.y * height);
      ctx.stroke();
    }

    // Draw landmarks
    for (let i = 0; i < landmarks.length; i++) {
      const landmark = landmarks[i];
      const x = width - landmark.x * width;
      const y = landmark.y * height;
      
      ctx.fillStyle = i === 0 || i === 4 || i === 8 || i === 12 || i === 16 || i === 20 ? '#ff0000' : '#00ff00';
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const applyEffect = (ctx: CanvasRenderingContext2D, width: number, height: number, mode: number) => {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    switch (mode) {
      case 0: // Plasma Field
        applyPlasmaField(ctx, data, width, height);
        break;
      case 1: // ASCII Art Live
        applyASCIIArt(ctx, width, height);
        break;
      case 2: // Rainbow ASCII
        applyRainbowASCII(ctx, width, height);
        break;
      case 3: // Vortex Dimension
        applyVortex(ctx, width, height);
        break;
      case 4: // Wireframe Reality
        applyWireframe(ctx, data, width, height);
        break;
      case 5: // Particle Universe
        applyParticleUniverse(ctx, width, height);
        break;
      case 6: // Neon Dot Matrix
        applyNeonDots(ctx, data, width, height);
        break;
      case 7: // Quantum Line World
        applyQuantumLines(ctx, data, width, height);
        break;
      case 8: // Digital Glitch
        applyDigitalGlitch(ctx, data, width, height);
        break;
      case 9: // Matrix Rain
        applyMatrixRain(ctx, width, height);
        break;
      case 10: // Crystal Hologram
        applyCrystalHologram(ctx, data, width, height);
        break;
    }
  };

  const applyPlasmaField = (ctx: CanvasRenderingContext2D, data: Uint8ClampedArray, width: number, height: number) => {
    const imageData = ctx.createImageData(width, height);
    const newData = imageData.data;
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        
        const value = Math.sin(x / 16.0 + timeRef.current) +
                     Math.sin(y / 8.0 - timeRef.current) +
                     Math.sin((x + y) / 16.0 + timeRef.current) +
                     Math.sin(Math.sqrt(x*x + y*y) / 8.0 + timeRef.current);
        
        const normalized = (value + 4.0) / 8.0;
        const hue = normalized * 360;
        
        const rgb = hslToRgb(hue, 100, 60);
        
        newData[i] = data[i] * 0.4 + rgb[0] * 0.6;
        newData[i + 1] = data[i + 1] * 0.4 + rgb[1] * 0.6;
        newData[i + 2] = data[i + 2] * 0.4 + rgb[2] * 0.6;
        newData[i + 3] = 255;
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  };

  const applyASCIIArt = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const ascii = ' .:-=+*#%@';
    const fontSize = 8;
    
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    ctx.font = `${fontSize}px monospace`;
    
    const cols = Math.floor(width / fontSize);
    const rows = Math.floor(height / fontSize);
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const pixelData = ctx.getImageData(x * fontSize, y * fontSize, 1, 1).data;
        const brightness = (pixelData[0] + pixelData[1] + pixelData[2]) / 3;
        const charIndex = Math.floor((brightness / 255) * (ascii.length - 1));
        
        ctx.fillStyle = `rgb(${pixelData[0] * 1.5}, ${pixelData[1] * 1.5}, ${pixelData[2] * 1.5})`;
        ctx.fillText(ascii[charIndex], x * fontSize, y * fontSize);
      }
    }
  };

  const applyRainbowASCII = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const ascii = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
    const fontSize = 10;
    
    ctx.fillStyle = '#0a0a1e';
    ctx.fillRect(0, 0, width, height);
    ctx.font = `${fontSize}px monospace`;
    
    const cols = Math.floor(width / (fontSize * 0.6));
    const rows = Math.floor(height / fontSize);
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * fontSize * 0.6;
        const py = y * fontSize;
        const pixelData = ctx.getImageData(px, py, 1, 1).data;
        const brightness = (pixelData[0] + pixelData[1] + pixelData[2]) / 3;
        const charIndex = Math.floor((brightness / 255) * (ascii.length - 1));
        
        const hue = ((px / width) + timeRef.current * 0.1) % 1.0;
        const rgb = hslToRgb(hue * 360, 100, 70);
        
        ctx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
        ctx.fillText(ascii[charIndex], px, py);
      }
    }
  };

  const applyVortex = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const imageData = ctx.getImageData(0, 0, width, height);
    const newImageData = ctx.createImageData(width, height);
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dx = x - centerX;
        const dy = y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        
        const newAngle = angle + (100 / (distance + 1)) * 0.1;
        const newX = Math.floor(centerX + Math.cos(newAngle) * distance);
        const newY = Math.floor(centerY + Math.sin(newAngle) * distance);
        
        if (newX >= 0 && newX < width && newY >= 0 && newY < height) {
          const oldIdx = (y * width + x) * 4;
          const newIdx = (newY * width + newX) * 4;
          
          newImageData.data[oldIdx] = imageData.data[newIdx];
          newImageData.data[oldIdx + 1] = imageData.data[newIdx + 1];
          newImageData.data[oldIdx + 2] = imageData.data[newIdx + 2];
          newImageData.data[oldIdx + 3] = 255;
        }
      }
    }
    
    ctx.putImageData(newImageData, 0, 0);
  };

  const applyWireframe = (ctx: CanvasRenderingContext2D, data: Uint8ClampedArray, width: number, height: number) => {
    // Convert to edges
    const edges: number[] = [];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = (y * width + x) * 4;
        const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
        
        const rightBrightness = (data[i + 4] + data[i + 5] + data[i + 6]) / 3;
        const bottomBrightness = (data[i + width * 4] + data[i + width * 4 + 1] + data[i + width * 4 + 2]) / 3;
        
        const edge = Math.abs(brightness - rightBrightness) + Math.abs(brightness - bottomBrightness);
        edges.push(edge > 30 ? 255 : 0);
      }
    }
    
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    
    // Draw grid
    ctx.strokeStyle = `rgba(0, ${100 + Math.sin(timeRef.current) * 50}, ${100 + Math.cos(timeRef.current) * 50}, 0.5)`;
    ctx.lineWidth = 1;
    
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    // Draw edges
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const edgeValue = edges[(y - 1) * (width - 2) + (x - 1)];
        if (edgeValue > 0) {
          ctx.fillStyle = '#00ffff';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };

  const applyParticleUniverse = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = 'rgba(5, 5, 15, 0.1)';
    ctx.fillRect(0, 0, width, height);
    
    // Add random particles
    if (Math.random() < 0.3) {
      for (let i = 0; i < 5; i++) {
        particlesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          life: 60,
          size: Math.random() * 3 + 2,
          color: hslToRgb(Math.random() * 360, 100, 60)
        });
      }
    }
    
    // Update and draw particles
    particlesRef.current = particlesRef.current.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      p.vx *= 1.02;
      p.vy *= 1.02;
      
      if (p.life > 0) {
        const alpha = p.life / 60;
        ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${alpha * 0.3})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha + 2, 0, Math.PI * 2);
        ctx.stroke();
        
        return true;
      }
      return false;
    });
  };

  const applyNeonDots = (ctx: CanvasRenderingContext2D, data: Uint8ClampedArray, width: number, height: number) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    
    const spacing = 12;
    
    for (let y = 0; y < height; y += spacing) {
      for (let x = 0; x < width; x += spacing) {
        const i = (y * width + x) * 4;
        const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
        const radius = ((255 - brightness) / 255) * 6 + 1;
        
        const r = Math.min(data[i] * 2.5, 255);
        const g = Math.min(data[i + 1] * 2.5, 255);
        const b = Math.min(data[i + 2] * 2.5, 255);
        
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        if (radius > 2) {
          ctx.strokeStyle = `rgba(${r/2}, ${g/2}, ${b/2}, 0.5)`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  };

  const applyQuantumLines = (ctx: CanvasRenderingContext2D, data: Uint8ClampedArray, width: number, height: number) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    
    // Edge detection
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = (y * width + x) * 4;
        
        const gx = -data[i - 4 - width * 4] + data[i + 4 - width * 4] +
                   -2 * data[i - 4] + 2 * data[i + 4] +
                   -data[i - 4 + width * 4] + data[i + 4 + width * 4];
        
        const gy = -data[i - 4 - width * 4] - 2 * data[i - width * 4] - data[i + 4 - width * 4] +
                   data[i - 4 + width * 4] + 2 * data[i + width * 4] + data[i + 4 + width * 4];
        
        const magnitude = Math.sqrt(gx * gx + gy * gy);
        
        if (magnitude > 50) {
          const hue = ((x / width) * 180 + timeRef.current * 50) % 360;
          const rgb = hslToRgb(hue, 100, 60);
          
          ctx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
  };

  const applyDigitalGlitch = (ctx: CanvasRenderingContext2D, data: Uint8ClampedArray, width: number, height: number) => {
    const imageData = ctx.createImageData(width, height);
    const newData = imageData.data;
    
    // RGB shift
    const offset = Math.floor(Math.sin(timeRef.current * 10) * 15);
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        
        const rX = Math.max(0, Math.min(width - 1, x + offset));
        const bX = Math.max(0, Math.min(width - 1, x - offset));
        
        const rIdx = (y * width + rX) * 4;
        const bIdx = (y * width + bX) * 4;
        
        newData[i] = data[rIdx];
        newData[i + 1] = data[i + 1];
        newData[i + 2] = data[bIdx + 2];
        newData[i + 3] = 255;
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
    
    // Random glitch blocks
    if (Math.random() < 0.4) {
      const numGlitches = Math.floor(Math.random() * 5) + 3;
      for (let i = 0; i < numGlitches; i++) {
        const gx = Math.floor(Math.random() * width);
        const gy = Math.floor(Math.random() * height);
        const gw = Math.floor(Math.random() * 50) + 20;
        const gh = Math.floor(Math.random() * 20) + 5;
        
        const sourceData = ctx.getImageData(gx, gy, gw, gh);
        const shiftX = Math.floor((Math.random() - 0.5) * 40);
        ctx.putImageData(sourceData, gx + shiftX, gy);
      }
    }
  };

  const applyMatrixRain = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = 'rgba(0, 10, 0, 0.05)';
    ctx.fillRect(0, 0, width, height);
    
    if (matrixColumnsRef.current.length === 0) {
      for (let i = 0; i < Math.floor(width / 20); i++) {
        matrixColumnsRef.current.push({
          x: i * 20,
          y: Math.random() * height,
          speed: Math.random() * 10 + 5
        });
      }
    }
    
    ctx.fillStyle = '#0f0';
    ctx.font = '16px monospace';
    
    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    
    for (const col of matrixColumnsRef.current) {
      const char = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(char, col.x, col.y);
      
      col.y += col.speed;
      if (col.y > height) {
        col.y = 0;
        col.speed = Math.random() * 10 + 5;
      }
    }
  };

  const applyCrystalHologram = (ctx: CanvasRenderingContext2D, data: Uint8ClampedArray, width: number, height: number) => {
    const imageData = ctx.createImageData(width, height);
    const newData = imageData.data;
    
    // Chromatic aberration + edge glow
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        
        // RGB shift
        const rX = Math.min(width - 1, x + 3);
        const bX = Math.max(0, x - 3);
        
        const rIdx = (y * width + rX) * 4;
        const bIdx = (y * width + bX) * 4;
        
        newData[i] = data[bIdx];
        newData[i + 1] = data[i + 1] * 1.4;
        newData[i + 2] = data[rIdx + 2];
        newData[i + 3] = 255;
        
        // Scanlines
        if (y % 3 === 0) {
          newData[i] *= 0.9;
          newData[i + 1] *= 0.9;
          newData[i + 2] *= 0.9;
        }
        
        // Edge detection for hologram effect
        if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
          const center = data[i];
          const right = data[i + 4];
          const bottom = data[i + width * 4];
          
          const edgeStrength = Math.abs(center - right) + Math.abs(center - bottom);
          
          if (edgeStrength > 30) {
            const hue = (y / height) * 180;
            const rgb = hslToRgb(hue, 100, 70);
            newData[i] = Math.min(255, newData[i] + rgb[0] * 0.5);
            newData[i + 1] = Math.min(255, newData[i + 1] + rgb[1] * 0.5);
            newData[i + 2] = Math.min(255, newData[i + 2] + rgb[2] * 0.5);
          }
        }
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  };

  const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
  };

  useEffect(() => {
    const handleResize = () => {
      if (originalCanvasRef.current && effectCanvasRef.current) {
        const width = window.innerWidth / 2;
        const height = window.innerHeight;
        
        originalCanvasRef.current.width = width;
        originalCanvasRef.current.height = height;
        effectCanvasRef.current.width = width;
        effectCanvasRef.current.height = height;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="absolute inset-0 flex">
      <canvas
        ref={originalCanvasRef}
        className="w-1/2 h-full"
        style={{ imageRendering: 'auto' }}
      />
      <canvas
        ref={effectCanvasRef}
        className="w-1/2 h-full"
        style={{ imageRendering: 'auto' }}
      />
    </div>
  );
}
