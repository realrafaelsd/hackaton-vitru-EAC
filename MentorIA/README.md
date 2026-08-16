# MentorIA — Assistente Virtual de Aprendizagem e Retenção Escolar

![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)
![Salesforce Agentforce](https://img.shields.io/badge/Salesforce-Agentforce%20Ready-00A1E0.svg)
![HackaVitru 2026](https://img.shields.io/badge/Hackathon-HackaVitru%202026-yellow.svg)

> **Projeto desenvolvido como proposta de solução para a problemática da evasão escolar no ensino superior EAD, focado nos dados internos e indicativos da Vitru Educação (UNIASSELVI), durante o HackaVitru 2026.**

---

## Apresentação do Projeto

O **MentorIA** é uma solução de Inteligência Artificial integrada ao Ambiente Virtual de Aprendizagem (AVA) da UNIASSELVI. O projeto ataca diretamente as causas de evasão escolar no ensino a distância, tais como isolamento do estudante, dúvidas acumuladas e falta de suporte em tempo real, oferecendo uma tutoria pedagógica contínua e personalizada por disciplina, agindo como possível substituto total da atual ferramenta mentoria (humana).

Na demonstração atual, o sistema está configurado na disciplina de **Ciência Política (DIR56)**.

---

## Informações do MVP & Integração Salesforce Agentforce

> **DISCLAIMER:**
> Para efeitos de apresentação do MVP no hackathon, a demonstração conta com um modo de simulação interativo no frontend (incluindo tempo de reflexão de 3 segundos, animação de escrita caractere por caractere e citação de páginas de apostilas).
> 
> Paralelamente, o **ambiente de backend em Node.js (`backend/`) está 100% estruturado e pronto** para conectar com a **Salesforce Agentforce Agent API**. A equipe Sales/Salesforce confirmou a viabilidade técnica da solução, garantindo que o agent indexará automaticamente a base de conhecimento (apostilas, transcrições de videoaulas, etc.) restringindo-se exclusivamente aos materiais oficiais do curso, sem consultas externas.

---

## Arquitetura do Sistema

```
[ Estudante no AVA (Navegador) ]
            │
            ├── (Front-end Estático / AVA UNIASSELVI)
            │   ├── Visão do Aluno & Disciplinas
            │   ├── Ciência Política (DIR56)
            │   └── Chat MentorIA (Simulação MVP + Interface de Streaming)
            │
            ▼
[ Backend Proxy (backend/server.js) ]  <-- Isolamento de Credenciais
            │   ├── Autenticação OAuth 2.0 (Client Credentials)
            │   └── Gerenciamento de Sessão por UUID
            │
            ▼
[ Salesforce Agentforce Agent API ]
            └── Base de Conhecimento (Apostilas / Materiais da Disciplina)
```

---

## Como Testar

### 1. Visualização do Front-end (Navegador)
Basta abrir o arquivo [`index.html`](file:///D:\Projects\HackaVitru\Seattle Project\site\index.html) na raiz do projeto em qualquer navegador ou utilitário como o **VS Code Live Server**:

```bash
# Abrindo no navegador (URL local via Live Server ou similar)
http://localhost:5500/
```

### 2. Abra a matéria "ciência política" (atualmente, única do MVP), clique no Fale com a MentorIA, digite a dúvida específica "Qual a relação entre Nicolau Machiavel e ciência política?", o chatbot irá responder corretamente com base exclusiva nos materiais fornecidos para a sua base de conhecimento. Para dúvidas inexistentes no material de apoio ou materiais que não foram disponibilizados no ambiente de nuvem consulta, digite a dúvida "Para Maquiavel, como o conflito entre a plebe e os nobres garantia a liberdade em Roma?", na qual o chatbot deve informar que não tem informaçÕes suficientes para responder a questão e irá sugerir que se pergunte diretamente ao professor na próxima aula (integração com planner).


### 3. Rodando o Backend Proxy (Agentforce, sugestão)

```bash
cd backend
npm install

# Copie o arquivo de exemplo de ambiente e preencha as credenciais
cp .env.example .env

# Inicie o servidor backend em modo de desenvolvimento
npm run dev
```

---

## Estrutura de Diretórios

```
Seattle Project/
├── index.html                 # Redirecionador automático de entrada
├── LICENSE                    # Licença GPL v3
├── README.md                  # Documentação principal
├── backend/                   # Proxy Node.js/Express para Salesforce Agentforce
│   ├── server.js              # Servidor proxy HTTP REST
│   ├── agentforce.js          # Módulo de autenticação OAuth e endpoints SF
│   ├── package.json           # Dependências do backend
│   └── README.md              # Guia específico da API do backend
└── site/                      # Interface web do AVA UNIASSELVI + MentorIA
    ├── index.html             # Página principal do AVA com integração
    ├── images/                # Recursos visuais e capas de livros
    ├── scripts/               # Scripts do ambiente virtual
    └── styles/                # Folhas de estilo CSS do AVA
```
