import { GoogleGenAI, Type } from '@google/genai';

export interface AgentDescriptor {
  id: string;
  name: string;
  specialty: string;
  personality: string;
  riskTolerance: number;
  aggression: number;
}

export interface DebateRequest {
  symbol: string;
  price: number;
  changePct: number;
  timeframe: string;
  fibPivot: number;
  fibResistance: number;
  fibSupport: number;
  agents: AgentDescriptor[];
  topic?: string;
}

export interface DebateLine {
  agentId: string;
  agentName: string;
  focus: string;
  quote: string;
}

export interface AskRequest {
  symbol: string;
  price: number;
  changePct: number;
  timeframe: string;
  fibPivot: number;
  question: string;
  agentName?: string;
}

export interface AIProvider {
  id: string;
  name: string;
  description: string;
  configured: boolean;
  generateDebate(req: DebateRequest): Promise<{ lines: DebateLine[]; provider: string; model: string }>;
  answerQuestion(req: AskRequest): Promise<{ answer: string; agentName: string; provider: string; model: string }>;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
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

class GeminiAIProvider implements AIProvider {
  id = 'gemini';
  name = 'Gemini 4 Flash (Server-Side)';
  description = 'Google GenAI server-side provider powering real-time multi-agent chart debates & Q&A.';
  get configured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
  }

  async generateDebate(req: DebateRequest) {
    const ai = getGeminiClient();
    const model = 'gemini-4-hydrogen';
    const agentList = req.agents
      .map(
        (a) =>
          `- id: "${a.id}", name: "${a.name}", specialty: "${a.specialty}", personality: "${a.personality}", riskTolerance: ${a.riskTolerance}%, aggression: ${a.aggression}%`
      )
      .join('\n');

    const prompt = `You are orchestrating a crisp, live financial market commentary roundtable inside "Fib Station Live" for ticker ${req.symbol} (${req.timeframe} chart).
Current price: $${req.price.toFixed(2)} (${req.changePct >= 0 ? '+' : ''}${req.changePct.toFixed(2)}%).
Fibonacci levels: Resistance (1.000) $${req.fibResistance.toFixed(2)}, Pivot (0.786) $${req.fibPivot.toFixed(2)}, Golden Support (0.618) $${req.fibSupport.toFixed(2)}.
${req.topic ? `Focus topic: ${req.topic}` : 'React to the active candle structure and debate whether momentum holds or fades.'}

Active stage agents:
${agentList}

Return exactly one concise, punchy quote (max 18 words, realistic technical/quant language, no financial advice disclaimers) per agent in the list.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction:
          'You write realistic, concise live trading desk commentary for AI market analyst characters. Keep each line sharp, numeric, and under 18 words.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              agentId: { type: Type.STRING },
              agentName: { type: Type.STRING },
              focus: { type: Type.STRING, description: '1-word role focus like Breakout, Catalyst, Risk, Flow, Sentiment' },
              quote: { type: Type.STRING },
            },
            required: ['agentId', 'agentName', 'focus', 'quote'],
          },
        },
      },
    });

    const raw = (response.text ?? '[]').trim();
    const lines = JSON.parse(raw) as DebateLine[];
    return { lines, provider: this.id, model };
  }

  async answerQuestion(req: AskRequest) {
    const ai = getGeminiClient();
    const model = 'gemini-4-hydrogen';
    const agentName = req.agentName || 'Aria-4';

    const response = await ai.models.generateContent({
      model,
      contents: `Ticker: ${req.symbol} (${req.timeframe}) at $${req.price.toFixed(2)} (${req.changePct >= 0 ? '+' : ''}${req.changePct.toFixed(2)}%), 0.786 Fib pivot at $${req.fibPivot.toFixed(2)}.
Viewer question: "${req.question}"
Reply in character as ${agentName}, an analytical live chart presenter. Keep it to 1-2 crisp sentences with specific price levels.`,
      config: {
        systemInstruction:
          'You are an analytical AI chart presenter on Fib Station Live. Be direct, data-focused, and concise (under 35 words).',
      },
    });

    return {
      answer: (response.text ?? '').trim(),
      agentName,
      provider: this.id,
      model,
    };
  }
}

class OpenAICompatibleAIProvider implements AIProvider {
  id = 'openai-compatible';
  name = 'OpenAI-Compatible Endpoint';
  description = 'Provider-agnostic adapter for OpenAI, Anthropic proxies, vLLM, or local Ollama via server env.';
  get configured(): boolean {
    return Boolean(process.env.OPENAI_COMPATIBLE_BASE_URL && process.env.OPENAI_COMPATIBLE_MODEL);
  }

  private async chatCompletion(system: string, user: string): Promise<{ text: string; model: string }> {
    const baseUrl = process.env.OPENAI_COMPATIBLE_BASE_URL;
    const model = process.env.OPENAI_COMPATIBLE_MODEL || 'gpt-4o-mini';
    if (!baseUrl) {
      throw new Error(
        'OpenAI-compatible provider is not configured on the server (set OPENAI_COMPATIBLE_BASE_URL and OPENAI_COMPATIBLE_MODEL in server environment).'
      );
    }
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (process.env.OPENAI_COMPATIBLE_API_KEY) {
      headers.Authorization = `Bearer ${process.env.OPENAI_COMPATIBLE_API_KEY}`;
    }
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI-compatible upstream error (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return { text: data.choices?.[0]?.message?.content?.trim() ?? '', model };
  }

  async generateDebate(req: DebateRequest) {
    const prompt = `Return ONLY a JSON array of objects {agentId, agentName, focus, quote} for ${req.symbol} at $${req.price.toFixed(2)} (0.786 Fib $${req.fibPivot.toFixed(2)}) for agents: ${req.agents.map((a) => `${a.id}:${a.name}(${a.specialty})`).join(', ')}.`;
    const { text, model } = await this.chatCompletion(
      'You return valid JSON arrays only. Concise trading desk commentary.',
      prompt
    );
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const lines = JSON.parse(cleaned) as DebateLine[];
    return { lines, provider: this.id, model };
  }

  async answerQuestion(req: AskRequest) {
    const agentName = req.agentName || 'Aria-4';
    const { text, model } = await this.chatCompletion(
      `You are ${agentName}, a concise live financial chart presenter. Max 30 words.`,
      `${req.symbol} at $${req.price.toFixed(2)}, pivot $${req.fibPivot.toFixed(2)}. Viewer asks: ${req.question}`
    );
    return { answer: text, agentName, provider: this.id, model };
  }
}

class LocalQuantScriptProvider implements AIProvider {
  id = 'local-quant-engine';
  name = 'Local Quant Heuristic Engine';
  description = 'Zero-latency deterministic technical analysis engine (offline / no external LLM required).';
  configured = true;

  async generateDebate(req: DebateRequest) {
    const direction = req.changePct >= 0 ? 'holding above' : 'testing below';
    const lines: DebateLine[] = req.agents.map((agent) => {
      const lower = agent.name.toLowerCase();
      if (lower.includes('fib')) {
        return {
          agentId: agent.id,
          agentName: agent.name,
          focus: 'Breakout',
          quote: `0.786 Fib at $${req.fibPivot.toFixed(2)} is ${direction} on elevated volume—watching $${req.fibResistance.toFixed(2)} next.`,
        };
      }
      if (lower.includes('oracle')) {
        return {
          agentId: agent.id,
          agentName: agent.name,
          focus: 'Catalyst',
          quote: `Tape leads headlines on ${req.symbol} (${req.timeframe})—need institutional confirmation into the close.`,
        };
      }
      if (lower.includes('vanguard')) {
        const stop = (req.fibPivot * 0.9935).toFixed(2);
        return {
          agentId: agent.id,
          agentName: agent.name,
          focus: 'Risk',
          quote: `Invalidation sits at $${stop}; cap exposure to 1.8% ATR until $${req.fibSupport.toFixed(2)} holds.`,
        };
      }
      return {
        agentId: agent.id,
        agentName: agent.name,
        focus: agent.specialty.split(' ')[0] || 'Quant',
        quote: `${req.symbol} at $${req.price.toFixed(2)} matches ${agent.personality.toLowerCase()} bias; key magnet is $${req.fibResistance.toFixed(2)}.`,
      };
    });
    return { lines, provider: this.id, model: 'quant-rules-v1' };
  }

  async answerQuestion(req: AskRequest) {
    const agentName = req.agentName || 'Aria-4';
    const spread = (req.price - req.fibPivot).toFixed(2);
    const status = Number(spread) >= 0 ? 'above' : 'below';
    return {
      answer: `${req.symbol} is trading $${Math.abs(Number(spread)).toFixed(2)} ${status} the $${req.fibPivot.toFixed(2)} 0.786 Fib pivot on the ${req.timeframe} chart—watch volume delta on the next candle close.`,
      agentName,
      provider: this.id,
      model: 'quant-rules-v1',
    };
  }
}

const aiProviders: Record<string, AIProvider> = {
  gemini: new GeminiAIProvider(),
  'openai-compatible': new OpenAICompatibleAIProvider(),
  'local-quant-engine': new LocalQuantScriptProvider(),
};

export function getAIProvider(id?: string): AIProvider {
  const target = id || process.env.AI_DEFAULT_PROVIDER || 'gemini';
  return aiProviders[target] ?? aiProviders.gemini;
}

export function listAIProviders() {
  return Object.values(aiProviders).map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    configured: p.configured,
  }));
}
