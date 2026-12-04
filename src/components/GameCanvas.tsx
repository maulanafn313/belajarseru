import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { SaveData } from '../types/game';
import { VillageScene } from '../game/VillageScene';

interface Props {
  initialSave: SaveData;
}

export const GameCanvas: React.FC<Props> = ({ initialSave }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      backgroundColor: '#86DF6B',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: '100%',
        height: '100%',
      },
      render: {
        antialias: true,
        pixelArt: false,
        powerPreference: 'low-power',
      },
      scene: [],
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Tambah dan jalankan scene dengan data save awal
    game.scene.add('VillageScene', VillageScene, true, { save: initialSave });

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
    // Mount sekali saat memasuki dunia game; pembaruan berikutnya lewat gameBus
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-none select-none overflow-hidden"
      aria-label="Peta Desa Ceria"
    />
  );
};
