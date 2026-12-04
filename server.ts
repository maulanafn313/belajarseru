import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface TutorRequestBody {
  jenjang?: string;
  misi?: string;
  soal?: string;
  kunci?: string;
  jawaban?: string;
  percobaan?: number;
  peranTutor?: string;
}

const VALID_EKSPRESI = new Set(['senang', 'berpikir', 'menyemangati']);

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  /**
   * Tutor AI Gemini — dipanggil HANYA saat anak menjawab salah.
   * Tidak menerima atau menyimpan data pribadi anak.
   */
  app.post('/api/tutor', async (req, res) => {
    const body = (req.body || {}) as TutorRequestBody;
    const jenjang = String(body.jenjang || 'SD Fase A').slice(0, 40);
    const misi = String(body.misi || 'Belajar di Desa Ceria').slice(0, 80);
    const soal = String(body.soal || '').slice(0, 320);
    const kunci = String(body.kunci || '').slice(0, 80);
    const jawaban = String(body.jawaban || '').slice(0, 80);
    const percobaan = Math.max(1, Math.min(5, Number(body.percobaan) || 1));
    const peranTutor = String(body.peranTutor || 'Guru').slice(0, 40);

    if (!soal || !kunci) {
      res.status(400).json({ error: 'Konteks soal dan kunci wajib diisi.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Tutor AI belum tersedia saat ini.' });
      return;
    }

    const systemInstruction = `Kamu adalah suara ${peranTutor} (Ayah/Ibu NPC atau Guru) di game, tutor ramah untuk anak Indonesia jenjang ${jenjang}. Konteks: misi ${misi}, soal ${soal}, kunci ${kunci}, jawaban anak ${jawaban}, percobaan ke-${percobaan}.
Aturan: (1) Jangan beri jawaban akhir di percobaan 1–2; percobaan 1 = pertanyaan pancingan, 2 = petunjuk pakai benda di game, 3 = contoh soal mirip. (2) Maks 3 kalimat; TK dan Fase A maks 10 kata per kalimat. (3) Puji usaha, bukan kepintaran. (4) Selalu pakai ${kunci}, jangan menghitung ulang. (5) Jangan menanyakan data pribadi. (6) Jika tidak yakin, jangan mengarang.
Output JSON saja: {"pesan":"...","ekspresi":"senang|berpikir|menyemangati"}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Berikan petunjuk ramah untuk percobaan ke-${percobaan}. Jawaban anak: "${jawaban}".`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              pesan: {
                type: Type.STRING,
                description: 'Pesan petunjuk singkat dan hangat untuk anak sesuai aturan percobaan.',
              },
              ekspresi: {
                type: Type.STRING,
                enum: ['senang', 'berpikir', 'menyemangati'],
                description: 'Ekspresi wajah tutor.',
              },
            },
            required: ['pesan', 'ekspresi'],
          },
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text || '').trim();
      const parsed = JSON.parse(rawText) as { pesan?: string; ekspresi?: string };
      const pesan = typeof parsed.pesan === 'string' ? parsed.pesan.trim() : '';
      const ekspresi =
        typeof parsed.ekspresi === 'string' && VALID_EKSPRESI.has(parsed.ekspresi)
          ? parsed.ekspresi
          : 'menyemangati';

      if (!pesan) {
        res.status(502).json({ error: 'Respons tutor kosong.' });
        return;
      }

      res.json({ pesan, ekspresi });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghubungi layanan tutor AI.';
      console.error('[api/tutor] Gemini error:', message);
      res.status(502).json({ error: 'Layanan tutor AI sedang sibuk.' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !hmrDisabled,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build belum tersedia.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`BelajarSeru server berjalan di http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
