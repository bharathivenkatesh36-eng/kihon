import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return geminiClient;
}

const senseiResponseSchema = {
  type: 'object',
  properties: {
    badge: {
      type: 'string',
      description: 'Short category label such as "Grammar + Pitch Accent" or "Keigo Register".',
    },
    summary: {
      type: 'string',
      description: 'Clear, concise 1-3 sentence explanation answering the learner question.',
    },
    cards: {
      type: 'array',
      description: '0 to 2 focused comparison or example breakdown cards.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          explanation: { type: 'string' },
          exampleJp: { type: 'string' },
          exampleEn: { type: 'string' },
        },
        required: ['title', 'explanation', 'exampleJp', 'exampleEn'],
      },
    },
    pitchAccent: {
      type: 'object',
      description: 'Optional pitch accent note if a Japanese word is relevant.',
      properties: {
        word: { type: 'string' },
        reading: { type: 'string' },
        patternName: { type: 'string' },
        moraPattern: { type: 'string' },
        note: { type: 'string' },
      },
      required: ['word', 'reading', 'patternName', 'moraPattern', 'note'],
    },
  },
  required: ['badge', 'summary', 'cards'],
};

app.post('/api/sensei', async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  const level = typeof req.body?.level === 'string' ? req.body.level.trim() : 'JLPT N4';
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

  if (!question) {
    res.status(400).json({ error: 'Please enter a Japanese language question.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'AI Sensei needs a configured GEMINI_API_KEY in Settings > Secrets to generate live explanations.',
    });
    return;
  }

  try {
    const contextText = history
      .filter((m: unknown): m is { role: string; text: string } => {
        if (!m || typeof m !== 'object') return false;
        const r = m as { role?: unknown; text?: unknown };
        return typeof r.role === 'string' && typeof r.text === 'string';
      })
      .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Learner' : 'Sensei'}: ${m.text}`)
      .join('\n');

    const prompt = contextText
      ? `Recent conversation:\n${contextText}\n\nLearner question (${level} context): ${question}`
      : `Learner question (${level} context): ${question}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are AI Sensei (先生), a warm, precise Japanese language tutor inside Nihongo Journey. Tailor explanations to the learner JLPT level. Explain nuance, register (casual vs polite vs keigo), particles, kanji breakdowns, and Tokyo pitch accent clearly. Always return valid JSON matching the requested schema. Include 1-2 helpful comparison or example cards with natural Japanese (kanji + kana) and English translations. Include pitchAccent whenever a Japanese word or verb is central to the answer.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: senseiResponseSchema,
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'AI Sensei returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to reach AI Sensei right now.';
    console.error('[api/sensei] error:', message);
    res.status(500).json({ error: `AI Sensei request failed: ${message}` });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nihongo Journey server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
