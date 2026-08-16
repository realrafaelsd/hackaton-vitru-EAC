# MentorIA — Backend Agentforce

Proxy Node.js/Express que conecta o chat **MentorIA** (frontend estático) com a **Salesforce Agentforce Agent API**.

## Arquitetura

```
[Aluno — Navegador]
      |  fetch POST /api/session/start
      |  fetch POST /api/chat
      v
[backend/server.js — porta 3001]   <- credenciais NUNCA saem daqui
      |  OAuth 2.0 Client Credentials
      |  Agent API REST
      v
[Salesforce Agentforce]
  └── Agent alimentado com apostilas / materiais da disciplina
```

---

## Pré-requisitos no Salesforce (time de integração)

1. **Habilitar Agentforce** na org e criar um agente personalizado (não o "Agentforce Default").
2. Criar uma **External Client App** com:
   - OAuth 2.0 Client Credentials Flow habilitado
   - Escopos: `api`, `chatbot_api`, `sfap_api`
3. Adicionar o domínio do servidor de backend na whitelist de **CORS / Trusted URLs** da org.
4. Anotar:
   - `SF_MY_DOMAIN_URL` ex: `https://meuorg.my.salesforce.com`
   - `SF_CLIENT_ID` e `SF_CLIENT_SECRET` da External Client App
   - `SF_AGENT_ID` ID do agente criado (formato `0Xx...`)

---

## Configuração

```bash
cd backend
cp .env.example .env
```

Edite `.env` com as credenciais reais.

| Variável             | Descricao                                         |
|----------------------|---------------------------------------------------|
| `SF_MY_DOMAIN_URL`   | URL do My Domain da org Salesforce                |
| `SF_CLIENT_ID`       | Consumer Key da External Client App               |
| `SF_CLIENT_SECRET`   | Consumer Secret da External Client App            |
| `SF_AGENT_ID`        | ID do agente Agentforce (comeca com `0Xx`)        |
| `PORT`               | Porta local do servidor (padrao: `3001`)          |
| `ALLOWED_ORIGIN`     | Origin permitida pelo CORS (URL do frontend)      |

---

## Rodando localmente

```bash
cd backend
npm install
npm run dev      # com hot-reload (nodemon)
# ou
npm start        # producao
```

---

## Endpoints

### GET /api/health
Verifica se o servidor esta ativo e se as credenciais estao configuradas.

Resposta: `{ "status": "ok", "agentforce_configured": true }`

---

### POST /api/session/start
Cria uma nova sessao no Agentforce e retorna a chave de sessao do frontend.

Resposta: `{ "externalKey": "uuid-da-sessao", "sessionId": "sf-session-id" }`

---

### POST /api/chat
Envia uma mensagem do aluno ao agente e retorna a resposta.

Corpo: `{ "message": "O que e democracia?", "externalKey": "uuid-da-sessao" }`

Resposta: `{ "reply": "Democracia e um regime politico em que..." }`

---

### DELETE /api/session/:externalKey
Encerra a sessao no Agentforce e libera recursos.

---

## Fluxo de mensagens

```
1. Aluno abre o chat -> frontend chama POST /api/session/start
2. Backend chama SF /services/oauth2/token  (token OAuth com cache)
3. Backend chama SF /einstein/ai-agent/v1/agents/{AGENT_ID}/sessions
4. Backend retorna externalKey ao frontend
5. Aluno digita mensagem -> frontend chama POST /api/chat
6. Backend chama SF /einstein/ai-agent/v1/sessions/{sessionId}/messages
7. SF Agentforce consulta base de conhecimento e retorna resposta
8. Backend extrai texto e devolve ao frontend
9. Frontend exibe resposta no chat
```

---

## Deploy em producao

1. Configure as variaveis de ambiente na plataforma (Railway, Render, VPS, etc.).
2. Atualize `ALLOWED_ORIGIN` para a URL de producao do frontend.
3. Coloque o backend atras de um reverse proxy (nginx/Caddy) com HTTPS.
4. Atualize `_mentoriaBackendUrl` em `site/index.html` para a URL publica do backend.
