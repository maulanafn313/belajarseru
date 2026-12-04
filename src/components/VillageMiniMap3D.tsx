import React, { useMemo } from 'react';
import { Navigation } from 'lucide-react';
import { gameBus } from '../game/eventBus';
import { SaveData } from '../types/game';
import {
  buildActiveInteractables3D,
  getNextMissionTarget3D,
} from '../world3d/villageInteractables';
import {
  VILLAGE_BUILDINGS,
  WORLD_HALF,
  WORLD_SIZE,
} from '../world3d/villageLayout';

interface Props {
  save: SaveData;
  playerPos: { x: number; z: number; yaw: number };
  onSelectDestination?: () => void;
}

const SHORT_BUILDING_LABELS: Record<string, string> = {
  rumah_dendi: 'Rumah Dendi',
  sekolah_sd: 'SDN Desa Ceria',
  balai_ibadah: 'Balai / Ibadah',
  pos_ronda: 'Pos Ronda',
  warung_1: 'Warung',
  warung_2: 'Warung',
  pasar_desa: 'Pasar',
  perpustakaan_desa: 'Perpustakaan',
  kandang_ayam: 'Kebun',
};

function toMapCoord(worldVal: number): number {
  return ((worldVal + WORLD_HALF) / WORLD_SIZE) * 100;
}

/**
 * Peta interaktif berbasis koordinat dunia 3D (80x80 m):
 * menampilkan posisi langsung Dendi, bangunan, jalan, zebra cross, dan pin misi "!".
 */
export const VillageMiniMap3D: React.FC<Props> = ({
  save,
  playerPos,
  onSelectDestination,
}) => {
  const interactables = useMemo(() => buildActiveInteractables3D(save), [save]);
  const missionPins = useMemo(
    () => interactables.filter((item) => item.hasMission),
    [interactables]
  );
  const nextTarget = useMemo(() => getNextMissionTarget3D(save), [save]);

  const px = toMapCoord(playerPos.x);
  const pz = toMapCoord(playerPos.z);

  const handlePinWaypoint = (x: number, z: number, label: string) => {
    gameBus.emit('set-mission-waypoint', { x, z, label });
    onSelectDestination?.();
  };

  return (
    <div className="mt-4 rounded-2xl border-[3px] border-[#4A2C1D] bg-[#8BD45D] p-2.5">
      <div className="flex items-center justify-between gap-2 mb-2 px-1">
        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#4A2C1D]">
          <Navigation className="w-4 h-4 text-[#1D4ED8]" />
          <span>Peta Dunia 3D Desa Ceria (80×80 m)</span>
        </div>
        {nextTarget && (
          <span className="text-xs font-extrabold text-[#9A3412] bg-[#FEF3C7] border border-[#4A2C1D] rounded-lg px-2 py-0.5 truncate max-w-[48%]">
            Panah: {nextTarget.label}
          </span>
        )}
      </div>

      {/* Kanvas SVG Peta Koordinat 3D [-40..40, -40..40] */}
      <div className="relative w-full aspect-[16/11] rounded-xl border-2 border-[#4A2C1D] bg-[#8BD45D] overflow-hidden">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          {/* Zona-zona utama sesuai koordinat 3D */}
          {/* Halaman Rumah */}
          <rect x={toMapCoord(-31)} y={toMapCoord(-19)} width={20} height={15} rx={2} fill="#96D968" />
          {/* Sawah Utara */}
          <rect x={toMapCoord(-12)} y={toMapCoord(-35)} width={15} height={20} rx={2} fill="#A3D95B" />
          {/* Halaman Sekolah */}
          <rect x={toMapCoord(2.5)} y={toMapCoord(-20.5)} width={21.25} height={16.25} rx={1.5} fill="#EFE3C2" />
          {/* Plaza Pasar */}
          <rect x={toMapCoord(19)} y={toMapCoord(-9)} width={20} height={25} rx={1.5} fill="#EBD6B2" />
          {/* Taman Desa */}
          <rect x={toMapCoord(-15)} y={toMapCoord(9)} width={37.5} height={26.25} rx={2} fill="#7AD456" />
          {/* Kebun Desa */}
          <rect x={toMapCoord(-36)} y={toMapCoord(10)} width={20} height={22.5} rx={2} fill="#9AC95B" />

          {/* Jalan Utama Timur-Barat (z = 0) */}
          <rect x={toMapCoord(-37)} y={toMapCoord(-3.1)} width={76} height={7.8} fill="#94A3B8" />
          {/* Jalan Cabang ke Taman */}
          <rect x={toMapCoord(-1)} y={toMapCoord(0)} width={7.8} height={12.5} fill="#94A3B8" />
          {/* Jalan Setapak ke Rumah, Sekolah, Kebun, Perpustakaan */}
          <rect x={toMapCoord(-23)} y={toMapCoord(-16)} width={2.5} height={16} fill="#D6B88D" />
          <rect x={toMapCoord(13)} y={toMapCoord(-16)} width={2.5} height={16} fill="#D6B88D" />
          <rect x={toMapCoord(-29)} y={toMapCoord(2)} width={2.5} height={16} fill="#D6B88D" />
          <rect x={toMapCoord(19)} y={toMapCoord(2)} width={2.5} height={20} fill="#D6B88D" />

          {/* Zebra Cross (x = -4, z = 0) */}
          <g fill="#FFFFFF">
            <rect x={toMapCoord(-5.8)} y={toMapCoord(-2.5)} width={3.6} height={1.1} />
            <rect x={toMapCoord(-5.8)} y={toMapCoord(-0.5)} width={3.6} height={1.1} />
            <rect x={toMapCoord(-5.8)} y={toMapCoord(1.5)} width={3.6} height={1.1} />
          </g>

          {/* Bangunan-bangunan sesuai collider 3D */}
          {VILLAGE_BUILDINGS.map((b) => {
            const w = (b.collider[0] / WORLD_SIZE) * 100;
            const h = (b.collider[2] / WORLD_SIZE) * 100;
            const bx = toMapCoord(b.position[0]) - w / 2;
            const bz = toMapCoord(b.position[2]) - h / 2;
            return (
              <g key={b.id}>
                <rect
                  x={bx}
                  y={bz}
                  width={w}
                  height={h}
                  rx={1.2}
                  fill={b.roofColor}
                  stroke="#4A2C1D"
                  strokeWidth={0.7}
                />
              </g>
            );
          })}

          {/* Garis arah dari Dendi ke tujuan misi aktif */}
          {nextTarget && (
            <line
              x1={px}
              y1={pz}
              x2={toMapCoord(nextTarget.x)}
              y2={toMapCoord(nextTarget.z)}
              stroke="#F59E0B"
              strokeWidth={0.9}
              strokeDasharray="2 1.5"
            />
          )}
        </svg>

        {/* Label bangunan ringkas & bisa diketuk untuk arahkan panah tanah */}
        {VILLAGE_BUILDINGS.filter((b) => b.id !== 'warung_2').map((b) => {
          const left = toMapCoord(b.position[0]);
          const top = toMapCoord(b.position[2]);
          return (
            <button
              key={`lbl_${b.id}`}
              type="button"
              onClick={() => handlePinWaypoint(b.position[0], b.position[2], b.label)}
              style={{ left: `${left}%`, top: `${top}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-[#FFFDF7]/92 border border-[#4A2C1D] text-[10px] sm:text-[11px] font-extrabold text-[#4A2C1D] leading-none whitespace-nowrap hover:bg-[#FEF3C7]"
              title={`Arahkan panah ke ${b.label}`}
            >
              {SHORT_BUILDING_LABELS[b.id] ?? b.label}
            </button>
          );
        })}

        {/* Pin Misi "!" sesuai posisi NPC/Objek di 3D */}
        {missionPins.map((pin) => {
          const left = toMapCoord(pin.x);
          const top = toMapCoord(pin.z);
          return (
            <button
              key={`pin_${pin.info.id}`}
              type="button"
              onClick={() => handlePinWaypoint(pin.x, pin.z, pin.info.label)}
              style={{ left: `${left}%`, top: `${top}%` }}
              title={`Arahkan panah ke ${pin.info.label}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#FBBF24] border-2 border-[#4A2C1D] text-[11px] font-display text-[#4A2C1D] flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
            >
              !
            </button>
          );
        })}

        {/* Penanda Posisi Langsung Dendi di Dunia 3D */}
        <div
          style={{ left: `${px}%`, top: `${pz}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10"
        >
          <div className="w-5 h-5 rounded-full bg-[#2563EB] border-2 border-white shadow-[0_0_0_2px_#4A2C1D] flex items-center justify-center">
            <span className="text-[9px] font-extrabold text-white leading-none">D</span>
          </div>
        </div>
      </div>

      {/* Legenda singkat */}
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-extrabold text-[#4A2C1D]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-3.5 h-3.5 rounded-full bg-[#2563EB] border border-white inline-block" />
            Posisi Dendi
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3.5 h-3.5 rounded-full bg-[#FBBF24] border border-[#4A2C1D] text-[9px] inline-flex items-center justify-center">
              !
            </span>
            Misi / Adab (ketuk untuk arahkan panah)
          </span>
        </div>
        <span className="text-[#365314]">
          Koordinat: ({Math.round(playerPos.x)}m, {Math.round(playerPos.z)}m)
        </span>
      </div>
    </div>
  );
};
