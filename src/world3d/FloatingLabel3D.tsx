import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createNameplateTexture(
  text: string,
  bgColor: string,
  textColor: string,
  borderColor: string
): { texture: THREE.CanvasTexture; aspect: number } {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '800 44px Nunito, system-ui, sans-serif';
    const textWidth = Math.min(430, ctx.measureText(text).width);
    const boxW = Math.max(170, textWidth + 56);
    const boxH = 78;
    const bx = (canvas.width - boxW) / 2;
    const by = (canvas.height - boxH) / 2;

    // Bayangan storybook halus di bawah
    drawRoundedRect(ctx, bx, by + 6, boxW, boxH, 24);
    ctx.fillStyle = borderColor;
    ctx.fill();

    // Isi papan nama
    drawRoundedRect(ctx, bx, by, boxW, boxH, 24);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    // Teks nama
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, by + boxH / 2 + 2, 420);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return { texture, aspect: canvas.width / canvas.height };
}

function createMissionBadgeTexture(symbol: '!' | '?'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 160, 160);
    const cx = 80;
    const cy = 78;
    const r = 56;

    // Bayangan
    ctx.beginPath();
    ctx.arc(cx, cy + 7, r, 0, Math.PI * 2);
    ctx.fillStyle = '#4A2C1D';
    ctx.fill();

    // Lingkaran utama
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = symbol === '!' ? '#FBBF24' : '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#4A2C1D';
    ctx.stroke();

    // Tanda seru / tanya
    ctx.fillStyle = symbol === '!' ? '#B45309' : '#4A2C1D';
    ctx.font = '900 76px "Lilita One", Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, cx, cy + 4);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

interface FloatingLabel3DProps {
  name: string;
  y: number;
  showMissionBadge?: boolean;
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  reducedMotion?: boolean;
  compact?: boolean;
}

/**
 * Label nama 3D di atas kepala NPC/objek beserta tanda "!" melayang jika punya misi.
 * Menggunakan THREE.Sprite berbasis CanvasTexture agar tajam dan ringan di HP/laptop.
 */
export const FloatingLabel3D: React.FC<FloatingLabel3DProps> = ({
  name,
  y,
  showMissionBadge = false,
  bgColor = '#FFFDF7',
  textColor = '#4A2C1D',
  borderColor = '#4A2C1D',
  reducedMotion = false,
  compact = false,
}) => {
  const badgeRef = useRef<THREE.Sprite | null>(null);

  const plate = useMemo(
    () => createNameplateTexture(name, bgColor, textColor, borderColor),
    [name, bgColor, textColor, borderColor]
  );

  const badgeTex = useMemo(
    () => (showMissionBadge ? createMissionBadgeTexture('!') : null),
    [showMissionBadge]
  );

  useEffect(() => {
    return () => {
      plate.texture.dispose();
    };
  }, [plate]);

  useEffect(() => {
    return () => {
      badgeTex?.dispose();
    };
  }, [badgeTex]);

  useFrame(({ clock }) => {
    if (badgeRef.current) {
      const bob = reducedMotion ? 0 : Math.sin(clock.getElapsedTime() * 3.4) * 0.08;
      badgeRef.current.position.y = y + (compact ? 0.48 : 0.56) + bob;
    }
  });

  const plateH = compact ? 0.36 : 0.44;
  const plateW = plateH * plate.aspect;

  return (
    <group>
      <sprite position={[0, y, 0]} scale={[plateW, plateH, 1]} renderOrder={10}>
        <spriteMaterial map={plate.texture} transparent depthWrite={false} />
      </sprite>
      {showMissionBadge && badgeTex && (
        <sprite
          ref={badgeRef}
          position={[0, y + (compact ? 0.48 : 0.56), 0]}
          scale={[0.52, 0.52, 1]}
          renderOrder={11}
        >
          <spriteMaterial map={badgeTex} transparent depthWrite={false} />
        </sprite>
      )}
    </group>
  );
};
