require('dotenv').config();
const fetch = require('node-fetch');

const SF_TOKEN_URL = `${process.env.SF_MY_DOMAIN_URL}/services/oauth2/token`;
const SF_AGENT_API_BASE = 'https://api.salesforce.com/einstein/ai-agent/v1';

let cachedToken = null;
let tokenExpiresAt = 0;

async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const params = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: process.env.SF_CLIENT_ID,
    client_secret: process.env.SF_CLIENT_SECRET,
  });

  const response = await fetch(SF_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Falha ao obter token Salesforce: ${response.status} — ${err}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in ? data.expires_in * 1000 : 3600000) - 60000;
  return cachedToken;
}

async function createSession(externalSessionKey) {
  const token = await getAccessToken();

  const response = await fetch(`${SF_AGENT_API_BASE}/agents/${process.env.SF_AGENT_ID}/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      externalSessionKey,
      instanceConfig: {
        endpoint: process.env.SF_MY_DOMAIN_URL,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Falha ao criar sessão Agentforce: ${response.status} — ${err}`);
  }

  return response.json();
}

async function sendMessage(sessionId, messageText, sequenceId) {
  const token = await getAccessToken();

  const response = await fetch(`${SF_AGENT_API_BASE}/sessions/${sessionId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: {
        sequenceId,
        type: 'Text',
        text: messageText,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Falha ao enviar mensagem Agentforce: ${response.status} — ${err}`);
  }

  return response.json();
}

async function endSession(sessionId) {
  const token = await getAccessToken();

  await fetch(`${SF_AGENT_API_BASE}/sessions/${sessionId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

module.exports = { createSession, sendMessage, endSession };
