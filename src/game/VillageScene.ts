import Phaser from 'phaser';
import { FRIEND_PARK_SLOTS } from '../data/friendsSocial';
import { getNpcDisplayName, NPC_PROFILES } from '../data/npcs';
import { getGrowthStageMeta, MAX_TREE_LEVEL } from '../data/progression';
import {
  CharacterConfig,
  InteractableInfo,
  NpcId,
  RELIGION_META,
  SaveData,
  TIME_OF_DAY_META,
  TimeOfDay,
} from '../types/game';
import { gameBus } from './eventBus';
import {
  buildVillageGrid,
  getZoneName,
  MAP_COLS,
  MAP_ROWS,
  SOLID_TILES,
  SPECIAL_POSITIONS,
  STATIC_PROPS,
  TILE,
  TILE_SIZE,
} from './mapData';
import { findPathAStar, GridPoint } from './pathfinding';
import { generateChibiTexture, generateVillageTextures } from './textureFactory';

interface WorldInteractable {
  info: InteractableInfo;
  x: number;
  y: number;
  tileX: number;
  tileY: number;
  sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Container;
  badgeContainer: Phaser.GameObjects.Container;
  badgeText: Phaser.GameObjects.Text;
  badgeBg: Phaser.GameObjects.Arc;
}

export class VillageScene extends Phaser.Scene {
  private grid: number[][] = [];
  private solidSet = new Set<string>();
  private saveData!: SaveData;
  private isPaused = false;

  private player!: Phaser.GameObjects.Sprite;
  private playerNameTag!: Phaser.GameObjects.Text;
  private path: GridPoint[] = [];
  private targetMarker!: Phaser.GameObjects.Arc;
  private pendingInteractAfterWalk: WorldInteractable | null = null;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    ENTER: Phaser.Input.Keyboard.Key;
  };
  private joystickVector = { x: 0, y: 0 };

  private interactables: WorldInteractable[] = [];
  private nearestInteractable: WorldInteractable | null = null;
  private lastEmittedNearbyId: string | null = null;
  private lastZoneName = '';
  private doorwayCooldown = 0;
  private zebraCooldown = 0;

  private pohonIlmuSprite!: Phaser.GameObjects.Sprite;
  private pohonKebaikanSprite!: Phaser.GameObjects.Sprite;
  private worshipSignText?: Phaser.GameObjects.Text;
  private skyOverlay!: Phaser.GameObjects.Rectangle;
  private nightGlows: Phaser.GameObjects.Arc[] = [];
  private npcNameTags = new Map<NpcId, Phaser.GameObjects.Text>();

  // Hadiah Terbuka Tahap 4
  private bikeSprite?: Phaser.GameObjects.Sprite;
  private roomDecorSprite?: Phaser.GameObjects.Sprite;
  private roomBookshelfSprite?: Phaser.GameObjects.Sprite;
  private personalGardenSprite?: Phaser.GameObjects.Sprite;
  private petSprite?: Phaser.GameObjects.Sprite;
  private petNameTag?: Phaser.GameObjects.Text;
  private lastOutfitKey = '';

  // Kunjungan Teman Asinkron di Taman Desa (Tahap 6)
  private visitingFriendNodes: Array<{
    friendId: string;
    interactableId: string;
    sprite: Phaser.GameObjects.Sprite;
    nameTag: Phaser.GameObjects.Text;
  }> = [];
  private lastFriendsSyncKey = '';

  private unsubscribers: Array<() => void> = [];
  private walkBobTimer = 0;

  constructor() {
    super({ key: 'VillageScene' });
  }

  init(data: { save: SaveData }) {
    this.saveData = data.save;
  }

  create() {
    this.grid = buildVillageGrid();
    this.solidSet.clear();
    this.interactables = [];
    this.nightGlows = [];

    generateVillageTextures(this);
    generateChibiTexture(this, 'player_chibi', this.saveData.character);
    (Object.keys(NPC_PROFILES) as NpcId[]).forEach((npcId) => {
      generateChibiTexture(this, `npc_${npcId}`, NPC_PROFILES[npcId].appearance);
    });

    const worldWidth = MAP_COLS * TILE_SIZE;
    const worldHeight = MAP_ROWS * TILE_SIZE;

    // 1. Render tilemap grid
    const tileTexMap: Record<number, string> = {
      [TILE.GRASS]: 'tile_grass',
      [TILE.ROAD]: 'tile_road',
      [TILE.WOOD_FLOOR]: 'tile_wood',
      [TILE.HOUSE_WALL]: 'tile_house_wall',
      [TILE.PORCH]: 'tile_porch',
      [TILE.ZEBRA]: 'tile_zebra',
      [TILE.SAWAH]: 'tile_sawah',
      [TILE.PARK_GRASS]: 'tile_park_grass',
      [TILE.SCHOOL_YARD]: 'tile_school_yard',
      [TILE.SCHOOL_WALL]: 'tile_school_wall',
      [TILE.MARKET_FLOOR]: 'tile_market',
      [TILE.GARDEN_SOIL]: 'tile_garden_soil',
      [TILE.LIBRARY_FLOOR]: 'tile_library_floor',
      [TILE.LIBRARY_WALL]: 'tile_library_wall',
      [TILE.WORSHIP_FLOOR]: 'tile_worship_floor',
      [TILE.WORSHIP_WALL]: 'tile_worship_wall',
    };

    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        const t = this.grid[y][x];
        const wx = x * TILE_SIZE + TILE_SIZE / 2;
        const wy = y * TILE_SIZE + TILE_SIZE / 2;
        this.add.image(wx, wy, tileTexMap[t] || 'tile_grass').setDepth(0);
        if (SOLID_TILES.has(t)) {
          this.solidSet.add(`${x},${y}`);
        }
      }
    }

    // 2. Bangunan Sekolah & Papan Lokasi
    this.createBuildingSigns();

    // 3. Render Props Statis + Lampu Malam
    for (const prop of STATIC_PROPS) {
      const wx = prop.tileX * TILE_SIZE + TILE_SIZE / 2;
      const wy = prop.tileY * TILE_SIZE + TILE_SIZE / 2;
      const sp = this.add.sprite(wx, wy, prop.texture).setOrigin(0.5, 0.72);
      sp.setDepth(wy);

      if (prop.solid) {
        this.solidSet.add(`${prop.tileX},${prop.tileY}`);
      }

      if (prop.texture === 'prop_lamp') {
        const glow = this.add.circle(wx, wy - 22, 46, 0xfef08a, 0).setDepth(5000);
        this.nightGlows.push(glow);
      }

      if (prop.id === 'kasur_tidur') {
        this.registerInteractable(
          {
            id: 'obj_kasur',
            kind: 'object',
            label: 'Kasur Tidur',
            badge: '?',
            objectType: 'kasur',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'mainan_tk') {
        this.registerInteractable(
          {
            id: 'obj_mainan_tk',
            kind: 'object',
            label: 'Mainan Warna & Bentuk',
            badge: '!',
            objectType: 'mainan_tk',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'bola_raka') {
        this.registerInteractable(
          {
            id: 'obj_bola_raka',
            kind: 'object',
            label: 'Bola Raka',
            badge: '!',
            objectType: 'bola_raka',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'meja_pasar') {
        this.registerInteractable(
          {
            id: 'obj_meja_pasar',
            kind: 'object',
            label: 'Belanja di Pasar',
            badge: '!',
            objectType: 'meja_pasar',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'keranjang_kebun') {
        this.registerInteractable(
          {
            id: 'obj_keranjang_kebun',
            kind: 'object',
            label: 'Panen Kebun',
            badge: '!',
            objectType: 'keranjang_kebun',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'rak_buku') {
        this.registerInteractable(
          {
            id: 'obj_rak_buku',
            kind: 'object',
            label: 'Rak Buku Cerita',
            badge: '!',
            objectType: 'rak_buku',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'meja_makan') {
        this.registerInteractable(
          {
            id: 'obj_meja_makan',
            kind: 'object',
            label: 'Sarapan Isi Piringku',
            badge: '!',
            objectType: 'meja_makan',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'bekal_sekolah') {
        this.registerInteractable(
          {
            id: 'obj_bekal_sekolah',
            kind: 'object',
            label: 'Berbagi Bekal',
            badge: '!',
            objectType: 'bekal_sekolah',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'dompet_jatuh') {
        this.registerInteractable(
          {
            id: 'obj_dompet_jatuh',
            kind: 'object',
            label: 'Dompet Terjatuh',
            badge: '!',
            objectType: 'dompet_jatuh',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'ayunan_taman') {
        this.registerInteractable(
          {
            id: 'obj_ayunan_taman',
            kind: 'object',
            label: 'Ayunan Taman',
            badge: '!',
            objectType: 'ayunan_taman',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'tong_sampah') {
        this.registerInteractable(
          {
            id: 'obj_tong_sampah',
            kind: 'object',
            label: 'Buang Sampah',
            badge: '!',
            objectType: 'tong_sampah',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'alat_olahraga') {
        this.registerInteractable(
          {
            id: 'obj_alat_olahraga',
            kind: 'object',
            label: 'Olahraga Ceria',
            badge: '!',
            objectType: 'alat_olahraga',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'antrean_pasar') {
        this.registerInteractable(
          {
            id: 'obj_antrean_pasar',
            kind: 'object',
            label: 'Antre di Warung',
            badge: '!',
            objectType: 'antrean_pasar',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'buku_jatuh') {
        this.registerInteractable(
          {
            id: 'obj_buku_jatuh',
            kind: 'object',
            label: 'Buku Terjatuh',
            badge: '!',
            objectType: 'buku_jatuh',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      } else if (prop.id === 'tempat_ibadah') {
        this.registerInteractable(
          {
            id: 'obj_tempat_ibadah',
            kind: 'object',
            label: RELIGION_META[this.saveData.parent.religion].placeName,
            badge: '!',
            objectType: 'tempat_ibadah',
          },
          prop.tileX,
          prop.tileY,
          sp
        );
      }
    }

    // 4. Pohon Ilmu & Pohon Kebaikan di Halaman Rumah
    this.createGardenTrees();

    // 5. Render NPC (Ayah, Ibu, Bu Guru, Raka, Sari)
    (Object.keys(NPC_PROFILES) as NpcId[]).forEach((npcId) => {
      const prof = NPC_PROFILES[npcId];
      const wx = prof.tileX * TILE_SIZE + TILE_SIZE / 2;
      const wy = prof.tileY * TILE_SIZE + TILE_SIZE / 2;
      const sp = this.add.sprite(wx, wy, `npc_${npcId}`).setOrigin(0.5, 0.78);
      sp.setDepth(wy);
      this.solidSet.add(`${prof.tileX},${prof.tileY}`);

      const displayName = getNpcDisplayName(npcId, this.saveData);
      const nameText = this.add
        .text(wx, wy + 18, displayName, {
          fontFamily: 'Nunito, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#4A2C1D',
          backgroundColor: '#FFFDF7',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(wy + 2);
      this.npcNameTags.set(npcId, nameText);

      this.registerInteractable(
        {
          id: `npc_${npcId}`,
          kind: 'npc',
          label: displayName,
          badge: '?',
          npcId,
        },
        prof.tileX,
        prof.tileY,
        sp
      );
    });

    // 6. Penanda tujuan ketuk
    this.targetMarker = this.add
      .circle(0, 0, 14, 0xfbbf24, 0.35)
      .setStrokeStyle(3, 0x4a2c1d, 0.85)
      .setVisible(false)
      .setDepth(10);

    // 7. Karakter Pemain + Hadiah Terbuka Tahap 4 (Sepeda, Kucing Mochi, Dekorasi, Rak Buku, Kebun)
    const startX = SPECIAL_POSITIONS.playerStart.x * TILE_SIZE + TILE_SIZE / 2;
    const startY = SPECIAL_POSITIONS.playerStart.y * TILE_SIZE + TILE_SIZE / 2;
    this.lastOutfitKey = `${this.saveData.character.outfitStyle}_${this.saveData.character.outfitColor}`;
    this.player = this.add.sprite(startX, startY, 'player_chibi').setOrigin(0.5, 0.78);
    this.player.setDepth(startY);

    this.bikeSprite = this.add
      .sprite(startX, startY + 2, 'prop_bike_overlay')
      .setOrigin(0.5, 0.5)
      .setDepth(startY - 1)
      .setVisible(false);

    this.createUnlockableRewards(startX, startY);
    this.syncUnlockableRewards();
    this.syncVisitingFriends();

    this.playerNameTag = this.add
      .text(startX, startY + 18, this.saveData.character.nickname || 'Bintang', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#FFFFFF',
        backgroundColor: '#2563EB',
        padding: { x: 7, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(startY + 2);

    // 8. Kamera mengikuti pemain dengan halus
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // 9. Lapisan pencahayaan siklus hari (Pagi/Siang/Sore/Malam)
    this.skyOverlay = this.add
      .rectangle(worldWidth / 2, worldHeight / 2, worldWidth + 200, worldHeight + 200, 0xffffff, 0)
      .setDepth(4500);
    this.applyTimeOfDay(this.saveData.session.timeOfDay);
    this.refreshBadges();

    // 10. Input: Ketuk/Klik peta untuk jalan (A*) atau langsung interaksi NPC/objek
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isPaused) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

      // Cek apakah mengetuk langsung salah satu NPC atau objek interaktif
      for (const item of this.interactables) {
        const dist = Phaser.Math.Distance.Between(worldPt.x, worldPt.y, item.x, item.y - 12);
        if (dist <= 40) {
          const playerDist = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y);
          if (playerDist <= 86) {
            this.path = [];
            this.targetMarker.setVisible(false);
            gameBus.emit('interact-triggered', item.info);
            return;
          }
          // Berjalan mendekati NPC/objek lalu otomatis buka interaksi
          this.pendingInteractAfterWalk = item;
          this.moveToTile(item.tileX, item.tileY);
          return;
        }
      }

      this.pendingInteractAfterWalk = null;
      const tx = Math.floor(worldPt.x / TILE_SIZE);
      const ty = Math.floor(worldPt.y / TILE_SIZE);
      this.moveToTile(tx, ty);
    });

    // 11. Keyboard (Panah / WASD / Space / Enter)
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        ENTER: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };
    }

    // 12. Bridge listeners dari React
    this.unsubscribers.push(
      gameBus.on('sync-save', (save) => {
        this.saveData = save;
        this.applyTimeOfDay(save.session.timeOfDay);
        this.updateTreeSprites();
        this.refreshBadges();
        this.playerNameTag.setText(save.character.nickname || 'Bintang');
        (Object.keys(NPC_PROFILES) as NpcId[]).forEach((npcId) => {
          const nextName = getNpcDisplayName(npcId, save);
          this.npcNameTags.get(npcId)?.setText(nextName);
          const inter = this.interactables.find((it) => it.info.npcId === npcId);
          if (inter) inter.info.label = nextName;
        });
        const relMeta = RELIGION_META[save.parent.religion];
        if (this.worshipSignText) {
          this.worshipSignText.setText(relMeta.signTitle);
          this.worshipSignText.setBackgroundColor(relMeta.accentHex);
        }
        const worshipObj = this.interactables.find((it) => it.info.objectType === 'tempat_ibadah');
        if (worshipObj) {
          worshipObj.info.label = relMeta.placeName;
        }
        const nextOutfitKey = `${save.character.outfitStyle}_${save.character.outfitColor}`;
        if (nextOutfitKey !== this.lastOutfitKey) {
          this.lastOutfitKey = nextOutfitKey;
          generateChibiTexture(this, 'player_chibi', save.character);
          this.player.setTexture('player_chibi');
        }
        this.syncUnlockableRewards();
        this.syncVisitingFriends();
      }),
      gameBus.on('set-paused', (paused) => {
        this.isPaused = paused;
        if (paused) {
          this.path = [];
          this.targetMarker.setVisible(false);
        }
      }),
      gameBus.on('joystick-move', (vec) => {
        this.joystickVector = vec;
        if (Math.hypot(vec.x, vec.y) > 0.1) {
          this.path = [];
          this.pendingInteractAfterWalk = null;
          this.targetMarker.setVisible(false);
        }
      }),
      gameBus.on('trigger-interact', (id) => {
        if (this.isPaused) return;
        const target = id
          ? this.interactables.find((it) => it.info.id === id)
          : this.nearestInteractable;
        if (target) {
          gameBus.emit('interact-triggered', target.info);
        }
      }),
      gameBus.on('tree-grow-effect', (kind) => {
        this.updateTreeSprites();
        const sprite = kind === 'ilmu' ? this.pohonIlmuSprite : this.pohonKebaikanSprite;
        if (sprite) {
          this.tweens.add({
            targets: sprite,
            scaleX: 1.22,
            scaleY: 1.22,
            duration: 240,
            yoyo: true,
            ease: 'Back.easeOut',
          });
        }
      }),
      gameBus.on('update-character', (cfg: CharacterConfig) => {
        generateChibiTexture(this, 'player_chibi', cfg);
        this.player.setTexture('player_chibi');
        this.playerNameTag.setText(cfg.nickname || 'Bintang');
      }),
      gameBus.on('set-time-of-day', (time: TimeOfDay) => {
        this.applyTimeOfDay(time);
        this.refreshBadges();
      }),
      gameBus.on('walk-to-location', (loc) => {
        if (this.isPaused) return;
        const pt = SPECIAL_POSITIONS.quickTravel[loc];
        this.pendingInteractAfterWalk = null;
        this.moveToTile(pt.x, pt.y);
      })
    );

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubscribers.forEach((fn) => fn());
      this.unsubscribers = [];
    });

    gameBus.emit('scene-ready');
  }

  private createBuildingSigns() {
    const signStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Lilita One, cursive',
      fontSize: '18px',
      color: '#FFFDF7',
      backgroundColor: '#4A2C1D',
      padding: { x: 10, y: 4 },
    };

    // Papan Rumah Kita
    this.add
      .text(7.5 * TILE_SIZE, 2.2 * TILE_SIZE, 'RUMAH KITA', signStyle)
      .setOrigin(0.5)
      .setDepth(2000);

    // Papan Sekolah SD Merah Putih
    this.add
      .text(25.5 * TILE_SIZE, 4.4 * TILE_SIZE, 'SDN DESA CERIA', {
        ...signStyle,
        backgroundColor: '#DC2626',
      })
      .setOrigin(0.5)
      .setDepth(2000);

    // Jendela hangat sekolah
    for (let x = 22; x <= 28; x += 2) {
      const wx = x * TILE_SIZE + TILE_SIZE / 2;
      const wy = 6 * TILE_SIZE + 12;
      this.add
        .rectangle(wx, wy, 26, 22, 0xfef3c7)
        .setStrokeStyle(3, 0x4a2c1d)
        .setDepth(1900);
    }

    // Papan Taman Desa
    this.add
      .text(18 * TILE_SIZE, 16.3 * TILE_SIZE, 'TAMAN DESA', {
        ...signStyle,
        backgroundColor: '#15803D',
      })
      .setOrigin(0.5)
      .setDepth(2000);

    // Papan Pasar Desa (Tahap 2)
    this.add
      .text(36.5 * TILE_SIZE, 9.2 * TILE_SIZE, 'PASAR DESA', {
        ...signStyle,
        backgroundColor: '#EA580C',
      })
      .setOrigin(0.5)
      .setDepth(2000);

    // Papan Kebun Desa (Tahap 2)
    this.add
      .text(5 * TILE_SIZE, 17.5 * TILE_SIZE, 'KEBUN DESA', {
        ...signStyle,
        backgroundColor: '#15803D',
      })
      .setOrigin(0.5)
      .setDepth(2000);

    // Papan Perpustakaan Desa (Tahap 2)
    this.add
      .text(35.5 * TILE_SIZE, 20.1 * TILE_SIZE, 'PERPUSTAKAAN', {
        ...signStyle,
        backgroundColor: '#1D4ED8',
      })
      .setOrigin(0.5)
      .setDepth(2000);

    // Papan Tempat Ibadah Desa (Tahap 3 — menyesuaikan agama yang dipilih orang tua)
    const relMeta = RELIGION_META[this.saveData.parent.religion];
    this.worshipSignText = this.add
      .text(36.5 * TILE_SIZE, 2.2 * TILE_SIZE, relMeta.signTitle, {
        ...signStyle,
        backgroundColor: relMeta.accentHex,
      })
      .setOrigin(0.5)
      .setDepth(2000);

    // Cahaya hangat dalam rumah, perpustakaan & tempat ibadah saat malam
    const houseGlow = this.add
      .circle(7.5 * TILE_SIZE, 5.5 * TILE_SIZE, 150, 0xfde68a, 0)
      .setDepth(4550);
    const libGlow = this.add
      .circle(35.5 * TILE_SIZE, 23.5 * TILE_SIZE, 140, 0xfde68a, 0)
      .setDepth(4550);
    const worshipGlow = this.add
      .circle(36.5 * TILE_SIZE, 4.5 * TILE_SIZE, 120, 0xfde68a, 0)
      .setDepth(4550);
    this.nightGlows.push(houseGlow, libGlow, worshipGlow);
  }

  private createGardenTrees() {
    const ilmuPos = SPECIAL_POSITIONS.pohonIlmu;
    const kebaikanPos = SPECIAL_POSITIONS.pohonKebaikan;

    const ix = ilmuPos.x * TILE_SIZE + TILE_SIZE / 2;
    const iy = ilmuPos.y * TILE_SIZE + TILE_SIZE / 2;
    const ilmuLv = Math.min(MAX_TREE_LEVEL, this.saveData.trees.ilmuLevel);
    this.pohonIlmuSprite = this.add.sprite(ix, iy, `tree_ilmu_${ilmuLv}`).setOrigin(0.5, 0.8);
    this.pohonIlmuSprite.setDepth(iy);
    this.solidSet.add(`${ilmuPos.x},${ilmuPos.y}`);

    this.add
      .text(ix, iy + 22, 'Pohon Ilmu', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#15803D',
        backgroundColor: '#FFFDF7',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(iy + 2);

    this.registerInteractable(
      {
        id: 'obj_pohon_ilmu',
        kind: 'object',
        label: 'Pohon Ilmu',
        badge: '?',
        objectType: 'pohon_ilmu',
      },
      ilmuPos.x,
      ilmuPos.y,
      this.pohonIlmuSprite
    );

    const kx = kebaikanPos.x * TILE_SIZE + TILE_SIZE / 2;
    const ky = kebaikanPos.y * TILE_SIZE + TILE_SIZE / 2;
    const kebaikanLv = Math.min(MAX_TREE_LEVEL, this.saveData.trees.kebaikanLevel);
    this.pohonKebaikanSprite = this.add
      .sprite(kx, ky, `tree_kebaikan_${kebaikanLv}`)
      .setOrigin(0.5, 0.8);
    this.pohonKebaikanSprite.setDepth(ky);
    this.solidSet.add(`${kebaikanPos.x},${kebaikanPos.y}`);

    this.add
      .text(kx, ky + 22, 'Pohon Kebaikan', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#C2410C',
        backgroundColor: '#FFFDF7',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(ky + 2);

    this.registerInteractable(
      {
        id: 'obj_pohon_kebaikan',
        kind: 'object',
        label: 'Pohon Kebaikan',
        badge: '?',
        objectType: 'pohon_kebaikan',
      },
      kebaikanPos.x,
      kebaikanPos.y,
      this.pohonKebaikanSprite
    );
  }

  private createUnlockableRewards(startX: number, startY: number) {
    // 1. Dekorasi Kamar Ceria (bunting warna-warni di kamar)
    const dx = 7 * TILE_SIZE + TILE_SIZE / 2;
    const dy = 3 * TILE_SIZE + 8;
    this.roomDecorSprite = this.add
      .sprite(dx, dy, 'prop_room_decor')
      .setOrigin(0.5, 0.5)
      .setDepth(dy + 40)
      .setVisible(false);

    // 2. Rak Buku Kamar (tile 10, 4 dalam rumah)
    const bx = 10 * TILE_SIZE + TILE_SIZE / 2;
    const by = 4 * TILE_SIZE + TILE_SIZE / 2;
    this.roomBookshelfSprite = this.add
      .sprite(bx, by, 'prop_room_bookshelf')
      .setOrigin(0.5, 0.72)
      .setDepth(by)
      .setVisible(false);

    // 3. Kebun Sendiri di Halaman Rumah (tile 3, 9)
    const gx = 3 * TILE_SIZE + TILE_SIZE / 2;
    const gy = 9 * TILE_SIZE + TILE_SIZE / 2;
    this.personalGardenSprite = this.add
      .sprite(gx, gy, 'prop_personal_garden')
      .setOrigin(0.5, 0.7)
      .setDepth(gy)
      .setVisible(false);

    // 4. Hewan Peliharaan Kucing Mochi (mengikuti pemain!)
    this.petSprite = this.add
      .sprite(startX - 38, startY + 10, 'pet_mochi')
      .setOrigin(0.5, 0.75)
      .setDepth(startY - 1)
      .setVisible(false);
    this.petNameTag = this.add
      .text(startX - 38, startY + 22, 'Mochi', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#9A3412',
        backgroundColor: '#FFFDF7',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5, 0)
      .setDepth(startY + 1)
      .setVisible(false);
  }

  private syncUnlockableRewards() {
    const rewards = new Set(this.saveData.progression?.unlockedRewards || []);

    // Dekorasi Kamar
    this.roomDecorSprite?.setVisible(rewards.has('dekorasi_kamar'));

    // Rak Buku Kamar (daftarkan interactable sekali saat terbuka)
    const hasBookshelf = rewards.has('rak_buku_kamar');
    this.roomBookshelfSprite?.setVisible(hasBookshelf);
    if (
      hasBookshelf &&
      this.roomBookshelfSprite &&
      !this.interactables.some((it) => it.info.id === 'obj_rak_buku_kamar')
    ) {
      this.registerInteractable(
        {
          id: 'obj_rak_buku_kamar',
          kind: 'object',
          label: 'Rak Buku Kamar',
          badge: '?',
          objectType: 'rak_buku_kamar',
        },
        10,
        4,
        this.roomBookshelfSprite
      );
    }

    // Kebun Sendiri di Halaman
    const hasGarden = rewards.has('kebun_sendiri');
    this.personalGardenSprite?.setVisible(hasGarden);
    if (
      hasGarden &&
      this.personalGardenSprite &&
      !this.interactables.some((it) => it.info.id === 'obj_kebun_sendiri')
    ) {
      this.registerInteractable(
        {
          id: 'obj_kebun_sendiri',
          kind: 'object',
          label: 'Kebun Sendiri',
          badge: '?',
          objectType: 'kebun_sendiri',
        },
        3,
        9,
        this.personalGardenSprite
      );
    }

    // Hewan Peliharaan Mochi
    const hasPet = rewards.has('hewan_peliharaan');
    this.petSprite?.setVisible(hasPet);
    this.petNameTag?.setVisible(hasPet);

    // Sepeda
    const riding = rewards.has('sepeda') && Boolean(this.saveData.progression?.ridingBike);
    this.bikeSprite?.setVisible(riding);
  }

  private updateTreeSprites() {
    if (this.pohonIlmuSprite) {
      const lv = Math.min(MAX_TREE_LEVEL, this.saveData.trees.ilmuLevel);
      this.pohonIlmuSprite.setTexture(`tree_ilmu_${lv}`);
    }
    if (this.pohonKebaikanSprite) {
      const lv = Math.min(MAX_TREE_LEVEL, this.saveData.trees.kebaikanLevel);
      this.pohonKebaikanSprite.setTexture(`tree_kebaikan_${lv}`);
    }
  }

  private registerInteractable(
    info: InteractableInfo,
    tileX: number,
    tileY: number,
    sprite: Phaser.GameObjects.Sprite
  ) {
    const x = tileX * TILE_SIZE + TILE_SIZE / 2;
    const y = tileY * TILE_SIZE + TILE_SIZE / 2;

    const badgeBg = this.add.circle(0, 0, 14, 0xfbbf24, 1).setStrokeStyle(3, 0x4a2c1d, 1);
    const badgeText = this.add
      .text(0, 0, info.badge, {
        fontFamily: 'Lilita One, cursive',
        fontSize: '18px',
        color: '#4A2C1D',
      })
      .setOrigin(0.5);

    const badgeContainer = this.add.container(x, y - 54, [badgeBg, badgeText]).setDepth(3500);

    this.interactables.push({
      info,
      x,
      y,
      tileX,
      tileY,
      sprite,
      badgeContainer,
      badgeText,
      badgeBg,
    });
  }

  /**
   * Menampilkan teman sungguhan yang sudah disetujui KEDUA orang tua di Taman Desa
   * (kunjungan asinkron, tidak real-time).
   */
  private syncVisitingFriends() {
    const activeFriends = (this.saveData.social?.friends || [])
      .filter((f) => f.status === 'aktif')
      .slice(0, FRIEND_PARK_SLOTS.length);

    const nextKey = activeFriends
      .map(
        (f) =>
          `${f.id}:${f.profile.nickname}:${f.profile.skinTone}:${f.profile.hairStyle}:${f.profile.hairColor}:${f.profile.outfitStyle}:${f.profile.outfitColor}`
      )
      .join('|');

    if (nextKey === this.lastFriendsSyncKey) return;
    this.lastFriendsSyncKey = nextKey;

    for (const node of this.visitingFriendNodes) {
      node.sprite.destroy();
      node.nameTag.destroy();
      const idx = this.interactables.findIndex((it) => it.info.id === node.interactableId);
      if (idx >= 0) {
        this.interactables[idx].badgeContainer.destroy();
        this.interactables.splice(idx, 1);
      }
    }
    this.visitingFriendNodes = [];

    activeFriends.forEach((friend, index) => {
      const slot = FRIEND_PARK_SLOTS[index];
      const texKey = `friend_${friend.id}`;
      generateChibiTexture(this, texKey, friend.profile);

      const wx = slot.x * TILE_SIZE + TILE_SIZE / 2;
      const wy = slot.y * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.sprite(wx, wy, texKey).setOrigin(0.5, 0.72).setDepth(wy);

      const nameTag = this.add
        .text(wx, wy + 18, `Teman: ${friend.profile.nickname}`, {
          fontFamily: 'Nunito, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#FFFFFF',
          backgroundColor: '#0F766E',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(wy + 1);

      const interactableId = `friend_visit_${friend.id}`;
      this.registerInteractable(
        {
          id: interactableId,
          kind: 'friend',
          label: friend.profile.nickname,
          badge: '!',
          friendId: friend.id,
        },
        slot.x,
        slot.y,
        sprite
      );

      this.visitingFriendNodes.push({
        friendId: friend.id,
        interactableId,
        sprite,
        nameTag,
      });
    });

    this.refreshBadges();
  }

  private refreshBadges() {
    const doneMath = this.saveData.session.completedMissionsToday.includes('math_kelereng');
    const doneTk = this.saveData.session.completedMissionsToday.includes('tk_warna_bentuk');
    const donePasar = this.saveData.session.completedMissionsToday.includes('pasar_rupiah');
    const doneKebun = this.saveData.session.completedMissionsToday.includes('kebun_panen');
    const donePerpus = this.saveData.session.completedMissionsToday.includes('perpustakaan_baca');
    const doneSalam = this.saveData.session.completedAdabToday.includes('salam_rumah');
    const doneBola = this.saveData.session.completedAdabToday.includes('pinjam_bola');
    const hasDueReviews = this.saveData.reviewQueue.some(
      (r) => r.dueDay <= this.saveData.session.dayNumber
    );
    const isMalam = this.saveData.session.timeOfDay === 'malam';

    const doneAdab = (id: string) =>
      this.saveData.session.completedAdabToday.includes(id as never);
    const doneHabit = (id: string) =>
      this.saveData.session.completedHabitsToday.includes(id as never);
    const religionActive = this.saveData.parent.religion !== 'nonaktif';

    for (const item of this.interactables) {
      let badge: '!' | '?' = '?';
      let visibleAlways = false;

      if (item.info.npcId === 'ibu' && (!doneSalam || !doneTk || !doneAdab('bantu_orangtua') || isMalam)) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'raka' && (!doneBola || !doneMath) && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'ayah' && (isMalam || hasDueReviews)) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'guru' && hasDueReviews && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'bu_warung' && (!donePasar || !doneAdab('antre_pasar')) && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'pak_tani' && !doneKebun && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'kak_pustaka' && (!donePerpus || !doneAdab('minta_maaf')) && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'mbah_wiro' && !doneAdab('hormati_lansia') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'pak_budi' && !doneAdab('seberang_jalan') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'ucok' && !doneAdab('bergantian_ayunan') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.npcId === 'made' && !doneAdab('jenguk_teman') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'kasur' && (isMalam || !doneHabit('bangun_pagi'))) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'meja_makan' && (!doneHabit('makan_sehat') || !doneAdab('bantu_orangtua')) && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'mainan_tk' && !doneTk && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'bola_raka' && !doneBola && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'meja_pasar' && !donePasar && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'keranjang_kebun' && !doneKebun && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'rak_buku' && !donePerpus && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'dompet_jatuh' && !doneAdab('jujur_dompet') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'bekal_sekolah' && !doneAdab('berbagi_bekal') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'tong_sampah' && !doneAdab('buang_sampah') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'ayunan_taman' && !doneAdab('bergantian_ayunan') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'alat_olahraga' && !doneHabit('berolahraga') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'antrean_pasar' && !doneAdab('antre_pasar') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.objectType === 'buku_jatuh' && !doneAdab('minta_maaf') && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (item.info.kind === 'friend' && !isMalam) {
        badge = '!';
        visibleAlways = true;
      } else if (
        item.info.objectType === 'tempat_ibadah' &&
        religionActive &&
        (!doneAdab('sopan_ibadah') || !doneHabit('beribadah'))
      ) {
        badge = '!';
        visibleAlways = true;
      }

      item.info.badge = badge;
      item.badgeText.setText(badge);
      item.badgeBg.setFillStyle(badge === '!' ? 0xfbbf24 : 0xfffdf7, 1);
      item.badgeContainer.setData('alwaysShow', visibleAlways);
    }
  }

  private applyTimeOfDay(time: TimeOfDay) {
    const meta = TIME_OF_DAY_META[time];
    this.skyOverlay.setFillStyle(meta.skyTint, meta.skyAlpha);
    const nightAlpha = time === 'malam' ? 0.28 : time === 'sore' ? 0.1 : 0;
    this.nightGlows.forEach((g) => g.setAlpha(nightAlpha));
  }

  private isTileWalkable = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= MAP_COLS || y >= MAP_ROWS) return false;
    return !this.solidSet.has(`${x},${y}`);
  };

  private moveToTile(targetX: number, targetY: number) {
    const curX = Math.floor(this.player.x / TILE_SIZE);
    const curY = Math.floor(this.player.y / TILE_SIZE);

    const newPath = findPathAStar(
      { x: curX, y: curY },
      { x: targetX, y: targetY },
      this.isTileWalkable,
      MAP_COLS,
      MAP_ROWS
    );

    if (newPath.length > 0) {
      this.path = newPath;
      const last = newPath[newPath.length - 1];
      this.targetMarker
        .setPosition(last.x * TILE_SIZE + TILE_SIZE / 2, last.y * TILE_SIZE + TILE_SIZE / 2)
        .setVisible(true);
    }
  }

  update(_time: number, delta: number) {
    if (!this.player) return;

    if (this.doorwayCooldown > 0) {
      this.doorwayCooldown -= delta;
    }
    if (this.zebraCooldown > 0) {
      this.zebraCooldown -= delta;
    }

    const dt = Math.min(delta, 40) / 1000;
    const ridingBike =
      Boolean(this.saveData.progression?.ridingBike) &&
      (this.saveData.progression?.unlockedRewards || []).includes('sepeda');
    const speed = ridingBike ? 280 : 175;
    const baseScale = getGrowthStageMeta(this.saveData.progression?.growthStage || 'si_kecil').spriteScale;
    let vx = 0;
    let vy = 0;

    if (!this.isPaused) {
      // Keyboard input
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) vx -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) vx += 1;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) vy -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) vy += 1;

      // Joystick input
      if (vx === 0 && vy === 0 && Math.hypot(this.joystickVector.x, this.joystickVector.y) > 0.12) {
        vx = this.joystickVector.x;
        vy = this.joystickVector.y;
      }

      // Keyboard Space/Enter interaksi
      if (
        (this.wasd?.SPACE && Phaser.Input.Keyboard.JustDown(this.wasd.SPACE)) ||
        (this.wasd?.ENTER && Phaser.Input.Keyboard.JustDown(this.wasd.ENTER))
      ) {
        if (this.nearestInteractable) {
          gameBus.emit('interact-triggered', this.nearestInteractable.info);
        }
      }

      if (vx !== 0 || vy !== 0) {
        this.path = [];
        this.pendingInteractAfterWalk = null;
        this.targetMarker.setVisible(false);

        const len = Math.hypot(vx, vy);
        const nx = this.player.x + (vx / len) * speed * dt;
        const ny = this.player.y + (vy / len) * speed * dt;

        const txX = Math.floor(nx / TILE_SIZE);
        const tyCur = Math.floor(this.player.y / TILE_SIZE);
        if (this.isTileWalkable(txX, tyCur)) {
          this.player.x = nx;
        }
        const txCur = Math.floor(this.player.x / TILE_SIZE);
        const tyY = Math.floor(ny / TILE_SIZE);
        if (this.isTileWalkable(txCur, tyY)) {
          this.player.y = ny;
        }

        if (vx < -0.1) this.player.setFlipX(true);
        else if (vx > 0.1) this.player.setFlipX(false);

        this.animateWalkStep(delta);
      } else if (this.path.length > 0) {
        const nextNode = this.path[0];
        const destX = nextNode.x * TILE_SIZE + TILE_SIZE / 2;
        const destY = nextNode.y * TILE_SIZE + TILE_SIZE / 2;
        const dx = destX - this.player.x;
        const dy = destY - this.player.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= speed * dt + 2) {
          this.player.setPosition(destX, destY);
          this.path.shift();
          if (this.path.length === 0) {
            this.targetMarker.setVisible(false);
            if (this.pendingInteractAfterWalk) {
              const target = this.pendingInteractAfterWalk;
              this.pendingInteractAfterWalk = null;
              gameBus.emit('interact-triggered', target.info);
            }
          }
        } else {
          this.player.x += (dx / dist) * speed * dt;
          this.player.y += (dy / dist) * speed * dt;
          if (dx < -2) this.player.setFlipX(true);
          else if (dx > 2) this.player.setFlipX(false);
          this.animateWalkStep(delta);
        }
      } else {
        this.player.setScale(baseScale, baseScale);
      }
    }

    // Update depth, nametag, sepeda & kucing peliharaan Mochi
    this.player.setDepth(this.player.y);
    this.playerNameTag.setPosition(this.player.x, this.player.y + 18).setDepth(this.player.y + 2);

    if (this.bikeSprite && this.bikeSprite.visible) {
      this.bikeSprite
        .setPosition(this.player.x, this.player.y + 4)
        .setFlipX(this.player.flipX)
        .setDepth(this.player.y - 1);
    }

    if (this.petSprite && this.petSprite.visible) {
      const followOffsetX = this.player.flipX ? 38 : -38;
      const targetPetX = this.player.x + followOffsetX;
      const targetPetY = this.player.y + 8;
      const pdx = targetPetX - this.petSprite.x;
      const pdy = targetPetY - this.petSprite.y;
      const pDist = Math.hypot(pdx, pdy);
      if (pDist > 10) {
        const followSpeed = ridingBike ? 255 : 155;
        this.petSprite.x += (pdx / pDist) * Math.min(pDist, followSpeed * dt);
        this.petSprite.y += (pdy / pDist) * Math.min(pDist, followSpeed * dt);
        this.petSprite.setFlipX(pdx < -2);
      }
      this.petSprite.setDepth(this.petSprite.y);
      this.petNameTag
        ?.setPosition(this.petSprite.x, this.petSprite.y + 12)
        .setDepth(this.petSprite.y + 1);
    }

    // Update nama zona saat berpindah lokasi
    const ptx = Math.floor(this.player.x / TILE_SIZE);
    const pty = Math.floor(this.player.y / TILE_SIZE);
    const zone = getZoneName(ptx, pty);
    if (zone !== this.lastZoneName) {
      this.lastZoneName = zone;
      gameBus.emit('zone-changed', zone);
    }

    // Cek situasi adab alami: melangkah di pintu masuk rumah saat salam belum dilakukan hari ini
    if (
      !this.isPaused &&
      this.doorwayCooldown <= 0 &&
      !this.saveData.session.completedAdabToday.includes('salam_rumah') &&
      SPECIAL_POSITIONS.doorTriggerTiles.some((t) => t.x === ptx && t.y === pty)
    ) {
      this.doorwayCooldown = 12000;
      this.path = [];
      this.targetMarker.setVisible(false);
      gameBus.emit('doorway-salam-triggered');
    }

    // Cek situasi adab alami: menyeberang di Zebra Cross pertama kali hari ini
    if (
      !this.isPaused &&
      this.zebraCooldown <= 0 &&
      !this.saveData.session.completedAdabToday.includes('seberang_jalan') &&
      SPECIAL_POSITIONS.zebraTriggerTiles.some((t) => t.x === ptx && t.y === pty)
    ) {
      this.zebraCooldown = 14000;
      this.path = [];
      this.targetMarker.setVisible(false);
      gameBus.emit('zebra-adab-triggered');
    }

    // Update interaksi terdekat & animasi bubble "!" / "?"
    let closest: WorldInteractable | null = null;
    let closestDist = 88;
    const reducedMotion = Boolean(this.saveData.parent?.reducedMotion);
    const bob = reducedMotion ? 0 : Math.sin(_time / 240) * 3;

    for (const item of this.interactables) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y);
      const isNear = d <= 88;
      const alwaysShow = Boolean(item.badgeContainer.getData('alwaysShow'));
      item.badgeContainer.setVisible(isNear || alwaysShow);
      item.badgeContainer.setY(item.y - 54 + bob);

      if (d < closestDist) {
        closestDist = d;
        closest = item;
      }
    }

    this.nearestInteractable = closest;
    const nextId = closest ? closest.info.id : null;
    if (nextId !== this.lastEmittedNearbyId) {
      this.lastEmittedNearbyId = nextId;
      gameBus.emit('nearby-interactable', closest ? closest.info : null);
    }
  }

  private animateWalkStep(delta: number) {
    const baseScale = getGrowthStageMeta(this.saveData.progression?.growthStage || 'si_kecil').spriteScale;
    if (this.saveData.parent?.reducedMotion) {
      this.player.setScale(baseScale, baseScale);
      return;
    }
    this.walkBobTimer += delta;
    const squash = Math.sin(this.walkBobTimer / 85) * 0.05;
    this.player.setScale(baseScale * (1 - squash), baseScale * (1 + squash));
  }
}
