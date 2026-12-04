import React, { useRef, useState } from 'react';
import { gameBus } from '../game/eventBus';

export const VirtualJoystick: React.FC = () => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const maxRadius = 38;

  const updateVector = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    gameBus.emit('joystick-move', { x: dx / maxRadius, y: dy / maxRadius });
  };

  const reset = () => {
    activePointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    gameBus.emit('joystick-move', { x: 0, y: 0 });
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Joystick gerak karakter"
      onPointerDown={(e) => {
        if (activePointerIdRef.current !== null) return;
        e.stopPropagation();
        activePointerIdRef.current = e.pointerId;
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        updateVector(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerIdRef.current !== e.pointerId) return;
        e.stopPropagation();
        updateVector(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerIdRef.current !== e.pointerId) return;
        e.stopPropagation();
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        reset();
      }}
      onPointerCancel={(e) => {
        if (activePointerIdRef.current !== e.pointerId) return;
        reset();
      }}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-30 w-[104px] h-[104px] sm:w-[120px] sm:h-[120px] [@media(max-height:480px)]:w-[96px] [@media(max-height:480px)]:h-[96px] rounded-full bg-[#FFFDF7]/85 border-[3px] border-[#4A2C1D] shadow-[0_4px_0_#4A2C1D] flex items-center justify-center touch-none select-none"
    >
      {/* Penunjuk arah halus */}
      <div className="absolute inset-2.5 sm:inset-3 rounded-full border-2 border-dashed border-[#4A2C1D]/25 pointer-events-none" />
      <div
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        className="w-[46px] h-[46px] sm:w-[54px] sm:h-[54px] [@media(max-height:480px)]:w-[42px] [@media(max-height:480px)]:h-[42px] rounded-full bg-[#FBBF24] border-[3px] border-[#4A2C1D] shadow-[0_3px_0_#4A2C1D] pointer-events-none"
      />
    </div>
  );
};
