require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { createSession, sendMessage, endSession } = require('./agentforce');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) || origin === process.env.ALLOWED_ORIGIN) {
      callback(null, true);
    } else {
      callback(null, true); // Permite em dev
    }
  },
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type', 'x-session-id'],
}));

const sessions = new Map();

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'MentorIA — Agentforce Proxy',
    agentforce_configured: !!(process.env.SF_CLIENT_ID && process.env.SF_AGENT_ID),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/session/start', async (req, res) => {
  try {
    const externalKey = uuidv4();
    const sfSession = await createSession(externalKey);
    const sessionId = sfSession.sessionId;

    sessions.set(externalKey, { sessionId, sequenceId: 0, createdAt: Date.now() });

    res.json({ externalKey, sessionId });
  } catch (err) {
    console.error('[/api/session/start]', err.message);
    res.status(502).json({ error: 'Não foi possível iniciar sessão com o Agentforce.', detail: err.message });
  }
});

app.post('/api/chat', async (req, res) => {
  const { message, externalKey } = req.body;

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Campo "message" é obrigatório e não pode estar vazio.' });
  }

  if (!externalKey || !sessions.has(externalKey)) {
    return res.status(400).json({ error: 'Sessão inválida ou expirada. Inicie uma nova sessão via /api/session/start.' });
  }

  const session = sessions.get(externalKey);
  session.sequenceId += 1;

  try {
    const result = await sendMessage(session.sessionId, message.trim(), session.sequenceId);

    const replyText = result?.messages?.[0]?.message ?? result?.reply ?? JSON.stringify(result);

    res.json({ reply: replyText });
  } catch (err) {
    console.error('[/api/chat]', err.message);
    res.status(502).json({ error: 'Erro ao comunicar com o Agentforce.', detail: err.message });
  }
});

app.delete('/api/session/:externalKey', async (req, res) => {
  const { externalKey } = req.params;
  const session = sessions.get(externalKey);

  if (!session) {
    return res.status(404).json({ error: 'Sessão não encontrada.' });
  }

  try {
    await endSession(session.sessionId);
    sessions.delete(externalKey);
    res.json({ message: 'Sessão encerrada com sucesso.' });
  } catch (err) {
    console.error('[DELETE /api/session]', err.message);
    sessions.delete(externalKey);
    res.status(502).json({ error: 'Erro ao encerrar sessão no Agentforce.', detail: err.message });
  }
});

setInterval(() => {
  const cutoff = Date.now() - 60 * 60 * 1000;
  for (const [key, session] of sessions.entries()) {
    if (session.createdAt < cutoff) {
      endSession(session.sessionId).catch(() => {});
      sessions.delete(key);
    }
  }
}, 10 * 60 * 1000);

app.listen(PORT, () => {
  console.log(`[MentorIA Backend] Rodando na porta ${PORT}`);
  console.log(`[MentorIA Backend] Agentforce Agent ID: ${process.env.SF_AGENT_ID || 'NÃO CONFIGURADO'}`);
});
