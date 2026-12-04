import { GraphicsQuality } from '../types/game';

export interface GraphicsPresetConfig {
  id: GraphicsQuality;
  label: string;
  shortDesc: string;
  maxDpr: number;
  shadows: boolean;
  shadowMapSize: number;
  antialias: boolean;
  grassCount: number;
  flowerCount: number;
  maxNightLights: number;
  npcAnimMaxDist: number;
  fogFar: number;
}

/**
 * Preset grafis Rendah / Sedang / Tinggi untuk menjaga 30+ fps di HP menengah.
 * Mengatur bayangan, jumlah rumput/bunga instanced, lampu malam, dan batas pixel ratio (1 / 1.5 / 2).
 */
export const GRAPHICS_PRESETS: Record<GraphicsQuality, GraphicsPresetConfig> = {
  rendah: {
    id: 'rendah',
    label: 'Rendah',
    shortDesc: 'Hemat baterai · Tanpa bayangan · Pixel 1x',
    maxDpr: 1,
    shadows: false,
    shadowMapSize: 512,
    antialias: false,
    grassCount: 80,
    flowerCount: 36,
    maxNightLights: 0,
    npcAnimMaxDist: 18,
    fogFar: 120,
  },
  sedang: {
    id: 'sedang',
    label: 'Sedang',
    shortDesc: 'Seimbang 30+ fps · Bayangan ringan · Pixel 1.5x',
    maxDpr: 1.5,
    shadows: true,
    shadowMapSize: 1024,
    antialias: true,
    grassCount: 180,
    flowerCount: 75,
    maxNightLights: 3,
    npcAnimMaxDist: 28,
    fogFar: 145,
  },
  tinggi: {
    id: 'tinggi',
    label: 'Tinggi',
    shortDesc: 'Tajam penuh · Bayangan halus · Pixel 2x',
    maxDpr: 2,
    shadows: true,
    shadowMapSize: 2048,
    antialias: true,
    grassCount: 320,
    flowerCount: 130,
    maxNightLights: 6,
    npcAnimMaxDist: 45,
    fogFar: 165,
  },
};

export const GRAPHICS_ORDER: GraphicsQuality[] = ['rendah', 'sedang', 'tinggi'];

export function getGraphicsPreset(quality?: GraphicsQuality): GraphicsPresetConfig {
  if (quality && quality in GRAPHICS_PRESETS) {
    return GRAPHICS_PRESETS[quality];
  }
  return GRAPHICS_PRESETS.sedang;
}

/**
 * Memeriksa apakah browser dan GPU perangkat mendukung WebGL untuk dunia 3D.
 * Jika gagal, aplikasi otomatis berpindah ke Mode Hemat (2D Phaser).
 */
export function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const isLost = 'isContextLost' in gl && typeof gl.isContextLost === 'function' ? gl.isContextLost() : false;
    (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    return !isLost;
  } catch {
    return false;
  }
}

/**
 * Mendeteksi Software WebGL (SwiftShader/llvmpipe/WARP) dari string GPU renderer
 * agar biaya render tetap aman tanpa mengubah isi scene.
 */
export function detectSoftwareWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}
