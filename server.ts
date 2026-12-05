import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  getMarketProvider,
  listMarketProviders,
  type Timeframe,
} from './server/providers/marketProvider.ts';
import {
  getAIProvider,
  listAIProviders,
  type DebateRequest,
  type AskRequest,
} from './server/providers/aiProvider.ts';
import { registerAuthRoutes } from './server/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // OAuth sign-on (Google today; provider-agnostic — see server/auth.ts)
  registerAuthRoutes(app);

  // Provider-agnostic registry metadata
  app.get('/api/providers', (_req, res) => {
    res.json({
      aiProviders: listAIProviders(),
      marketProviders: listMarketProviders(),
      defaultAiProvider: process.env.AI_DEFAULT_PROVIDER || 'gemini',
      defaultMarketProvider: process.env.MARKET_DATA_PROVIDER || 'fib-realtime-sim',
    });
  });

  // Market rooms directory
  app.get('/api/market/rooms', async (req, res) => {
    try {
      const providerId = typeof req.query.provider === 'string' ? req.query.provider : undefined;
      const provider = getMarketProvider(providerId);
      const rooms = await provider.getRooms();
      res.json({ providerId: provider.id, providerName: provider.name, rooms });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load market rooms';
      res.status(502).json({ error: message });
    }
  });

  // Living Chart OHLCV + Fibonacci levels
  app.get('/api/market/candles/:symbol', async (req, res) => {
    try {
      const symbol = String(req.params.symbol || 'NVDA').toUpperCase();
      const tfRaw = typeof req.query.timeframe === 'string' ? req.query.timeframe : '5m';
      const validTfs: Timeframe[] = ['1m', '5m', '15m', '1H', '4H'];
      const timeframe: Timeframe = validTfs.includes(tfRaw as Timeframe) ? (tfRaw as Timeframe) : '5m';
      const providerId = typeof req.query.provider === 'string' ? req.query.provider : undefined;
      const provider = getMarketProvider(providerId);
      const payload = await provider.getChart(symbol, timeframe);
      res.json(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load candles';
      res.status(502).json({ error: message });
    }
  });

  // Live Multi-Agent AI Debate endpoint
  app.post('/api/ai/debate', async (req, res) => {
    try {
      const { providerId, ...body } = req.body as DebateRequest & { providerId?: string };
      if (!body.symbol || !Array.isArray(body.agents) || body.agents.length === 0) {
        res.status(400).json({ error: 'symbol and at least one stage agent are required.' });
        return;
      }
      const provider = getAIProvider(providerId);
      const result = await provider.generateDebate(body);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI debate generation failed';
      const status = message.includes('not configured') ? 503 : 502;
      res.status(status).json({ error: message });
    }
  });

  // Live AI Presenter Q&A endpoint
  app.post('/api/ai/ask', async (req, res) => {
    try {
      const { providerId, ...body } = req.body as AskRequest & { providerId?: string };
      if (!body.symbol || !body.question || !body.question.trim()) {
        res.status(400).json({ error: 'symbol and question are required.' });
        return;
      }
      const provider = getAIProvider(providerId);
      const result = await provider.answerQuestion(body);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI Q&A generation failed';
      const status = message.includes('not configured') ? 503 : 502;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*splat', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fib Station Live server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
