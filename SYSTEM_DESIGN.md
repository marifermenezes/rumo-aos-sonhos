# System Design — Rumo aos Sonhos

> Documento de arquitetura elaborado com base nas práticas de **Architecture Patterns (Clean/Hexagonal)**, **Backend Architect**, **Frontend Developer** e **API Design Principles**.

---

## 1. Visão do Produto & Requisitos

O **Rumo aos Sonhos** começou como um PWA pessoal de hábitos, humor e economias. Com a evolução planejada (Estúdio de Customização, Simulador Financeiro, Coach IA, English Coach, RAG no Diário e Assistente MCP), ele passa a ter **dois papéis**:
1. **Produto real multiusuário** (PWA instalável no celular e desktop).
2. **Laboratório de engenharia de software** (Java/Spring Boot, arquitetura limpa, IA aplicada e segurança bancária).

### Requisitos Não-Funcionais (NFRs)
| Atributo | Meta | Como atingir |
|---|---|---|
| **Performance percebida** | Check-in < 150ms | Atualização otimista no front + PWA/Service Worker |
| **Segurança & Privacidade** | Isolamento total por usuário | Supabase Auth (JWT) + RLS no Postgres + mascaramento de PII antes de LLMs |
| **Manutenibilidade** | Fácil evoluir e testar | TypeScript no front + Arquitetura Hexagonal + JUnit/Mockito no backend |
| **Custo inicial** | R\$ 0/mês no início | GitHub Pages / Cloudflare Pages + Supabase Free + Gemini Free Tier + Cloud Run/Render |
| **Escalabilidade** | Suportar de 1 a 50k+ usuários | Backend stateless, paginação por período, Storage para imagens, cache em IA |

---

## 2. Decisão de Stack: Manter HTML/CSS/JS ou Evoluir? (ADR-001)

### Comparativo de Frontend

| Critério | HTML + CSS + JS puro *(atual)* | **Vite + React 19 + TypeScript** *(Recomendado)* | Next.js (App Router) |
|---|---|---|---|
| **Complexidade de build** | Zero | Baixa (`npm run build`) | Média/Alta (SSR, Server/Client boundaries) |
| **Hospedagem grátis no GitHub Pages** | Sim | **Sim** (gera estático) | Só se desligar SSR (perde o diferencial) |
| **Manutenção com Estúdio + IA + Gráficos** | Difícil (`app.js` cresce em template strings) | **Excelente** (componentes isolados + tipos) | Excelente |
| **Tipagem e segurança contra bugs** | Nenhuma | **Alta (TypeScript)** | Alta (TypeScript) |
| **PWA / Offline** | Manual (`sw.js`) | **Automático (`vite-plugin-pwa`)** | Requer configuração extra |
| **Encaixe com backend Java** | Médio | **Perfeito** (SPA consome API REST Java) | Redundante (Next já quer ser backend Node) |

### Veredito (ADR-001)
* **Não vale manter HTML/CSS/JS puro** para as próximas fases: o `app.js` já está perto de 500 linhas com estado global mutável (`S`) e HTML concatenado em string. Com o **Estúdio de Customização** (preview em tempo real, paletas, fontes, fundos) + **Simulador** + **Chat RAG**, a manutenção ficaria frágil.
* **Não vale ir para Next.js**: o app vive atrás de login (não precisa de SEO nas telas internas) e **o backend de estudos será em Java/Spring Boot** (o que faz sentido para o seu trabalho no banco). Usar Next.js criaria dois backends (Node + Java) sem necessidade.
* **Escolha recomendada:**
  * **Frontend:** **Vite + React + TypeScript** + CSS Tokens (ou Tailwind) + **TanStack Query** (cache e sync com servidor) + `vite-plugin-pwa`.
  * **Backend de Domínio & IA:** **Java 21 + Spring Boot 3** (Spring Security JWT, Spring AI / RestClient, JUnit 5 + Mockito).
  * **Banco, Auth e Vetores:** **Supabase** (Postgres + Auth + RLS + `pgvector` + **Supabase Storage**).

---

## 3. Arquitetura de Alto Nível

### Por que Monólito Modular + Arquitetura Hexagonal (e não Microsserviços)?
Para o estágio atual, microsserviços trariam custo operacional, latência de rede e complexidade distribuída sem ganho. A melhor prática é um **Monólito Modular em Spring Boot** organizado com **Arquitetura Hexagonal (Ports & Adapters)**:
* O **Domínio** (regras de cálculo financeiro, validação de guardrails, lógica de hábitos) não depende de framework nem de fornecedor de IA.
* **Adapters de Entrada:** Controllers REST (`/api/v1/...`) e (na Fase 4) servidor MCP.
* **Adapters de Saída:** Gemini API, Supabase Postgres/`pgvector`, API de câmbio.
* Se um dia precisar escalar um módulo isoladamente (ex.: processamento de embeddings), ele já está desacoplado para virar um serviço separado.

```mermaid
flowchart TB
    subgraph Client["Cliente PWA (GitHub / Cloudflare Pages)"]
        UI["Vite + React + TypeScript"]
        SW["Service Worker (PWA Cache)"]
        Theme["Theme Engine (CSS Variables)"]
    end

    subgraph Supabase["Supabase (BaaS)"]
        Auth["Supabase Auth (JWT)"]
        PG[("Postgres + RLS")]
        Vec[("pgvector (Embeddings)")]
        Store["Supabase Storage (Avatares & Fundos)"]
    end

    subgraph JavaAPI["Backend Java 21 + Spring Boot 3 (Hexagonal)"]
        Sec["Spring Security (JWT Validator + Rate Limit)"]
        Fin["Módulo Finance (BigDecimal + Câmbio)"]
        Coach["Módulo AI Coach (Structured JSON + English)"]
        RAG["Módulo Journal RAG (Embeddings + Grounding)"]
        Guard["Guardrails (PII/LGPD + Auditoria + HITL)"]
    end

    LLM["Gemini API (LLM + Embeddings)"]

    UI -->|"Login / CRUD rápido (RLS)"| Auth
    UI -->|"Leitura/Escrita diária"| PG
    UI -->|"Upload de fotos"| Store
    UI -->|"Bearer JWT (REST /api/v1)"| Sec

    Sec --> Fin
    Sec --> Coach
    Sec --> RAG
    Coach --> Guard
    RAG --> Guard
    Guard --> LLM
    RAG --> Vec
    Fin --> PG
```

---

## 4. Modelo de Dados & Melhorias Críticas de Escala

```mermaid
erDiagram
    PROFILES ||--o{ DREAMS : owns
    PROFILES ||--o{ HABITS : owns
    PROFILES ||--o{ GOALS : owns
    PROFILES ||--o{ MOODS : logs
    PROFILES ||--o{ VOCAB : learns
    PROFILES ||--o{ AI_AUDIT_LOGS : generates
    DREAMS ||--o{ HABITS : links
    DREAMS ||--o{ GOALS : links
    HABITS ||--o{ HABIT_LOGS : records
    HABITS ||--o{ NOTES : has
    NOTES ||--o| NOTE_EMBEDDINGS : embeds
    GOALS ||--o{ DEPOSITS : receives

    PROFILES {
        uuid user_id PK
        int daily_minutes
        text display_name
        text avatar_url
        jsonb theme
    }
    NOTE_EMBEDDINGS {
        uuid id PK
        uuid user_id
        uuid note_id FK
        text content
        vector embedding
        date day
    }
    AI_AUDIT_LOGS {
        uuid id PK
        uuid user_id
        text action
        int latency_ms
        int tokens_est
        timestamptz created_at
    }
```

### Dois ajustes importantes no modelo atual antes de escalar
1. **Mover imagens de Base64 para Supabase Storage:**
   Hoje `profiles.avatar` guarda a imagem em Base64 dentro do banco. Para centenas/milhares de usuários (e com upload de **plano de fundo no Estúdio**), isso infla o Postgres. O correto é gravar o arquivo no **Supabase Storage** e salvar só a `avatar_url` / `bg_url` em `profiles`.
2. **Trocar `fetchAll` por consultas com janela de data:**
   Hoje `app.js` baixa **todos** os `habit_logs` da história inteira do usuário toda vez que abre. O correto para escalar é:
   * Carregar na tela inicial apenas os **últimos 120 dias** (suficiente para o heatmap de 12 semanas + ritmo de 30 dias + comparação anterior).
   * Usar **funções SQL / views agregadas** para totais históricos (`horas totais`, `melhor sequência`, `gráfico mensal`).

---

## 5. Design da API REST (Backend Java)

Seguindo **API Design Principles**:
* **Versionamento por URL:** `/api/v1/...`
* **Autenticação:** `Authorization: Bearer <supabase_access_token>` validado via JWKS/JWT secret do Supabase.
* **Padrão de erro:** RFC 7807 (`ProblemDetail` nativo do Spring Boot 3) — nunca expor stack trace ao cliente.
* **Resiliência:** timeouts curtos na chamada do Gemini, retry com backoff para falhas transitórias e fallback amigável.
* **Rate Limiting por usuário:** ex. 10 chamadas de IA/hora por `user_id` (evita abuso e estouro de cota).

### Contratos Principais
| Método | Endpoint | Função |
|---|---|---|
| `POST` | `/api/v1/simulations/savings` | Simula prazo e juros compostos (`BigDecimal`) + conversão EUR/USD |
| `POST` | `/api/v1/ai/weekly-review` | Gera análise semanal estruturada em JSON (com cache de 24h) |
| `POST` | `/api/v1/ai/english-coach` | Corrige nota em inglês e extrai vocabulário |
| `POST` | `/api/v1/ai/journal/embed` | Gera/atualiza embedding de uma nota no `pgvector` |
| `POST` | `/api/v1/ai/journal/ask` | Responde perguntas via RAG citando datas das notas |
| `POST` | `/api/v1/ai/assistant` | Assistente com tools + confirmação humana (*human-in-the-loop*) |

---

## 6. Esse App é Escalável? (Análise Honesta por Faixa)

**Sim — a arquitetura é escalável**, mas cada faixa de usuários exige um nível de maturidade diferente:

| Faixa de usuários | Gargalo provável | Solução necessária | Custo estimado |
|---|---|---|---|
| **1 – 1.000** *(atual / portfólio)* | Pausa de 7 dias do Supabase Free se ninguém abrir | Uso semanal ou ping de saúde; tudo roda no Free Tier | **R\$ 0/mês** |
| **1.000 – 15.000** | 1) `fetchAll` lento<br/>2) Base64 no banco<br/>3) Cota/custo de IA | 1) Janela de 120 dias + índices `(user_id, day desc)`<br/>2) Supabase Storage<br/>3) Cache de resumo + Rate Limit por usuário | ~\$25–50/mês (Supabase Pro + instância Java) |
| **15.000 – 100.000+** | Conexões no Postgres, picos de IA e geração de embeddings | Connection pooling (Supavisor/PgBouncer), Redis para cache/rate-limit, fila assíncrona (SQS/RabbitMQ) para embeddings, múltiplas réplicas stateless do Spring Boot | Sob demanda (escala horizontal) |

---

## 7. Estratégia de Migração (Strangler Pattern)

Sem quebrar o app que você já usa no celular hoje:

1. **Manter o app atual no ar** enquanto estruturamos a nova base.
2. **Etapa A — Migrar Front para Vite + React + TypeScript** (com `vite-plugin-pwa` e **Estúdio de Customização** já nascendo limpo em componentes + `profiles.theme jsonb` + Supabase Storage).
3. **Etapa B — Subir o Backend Java (`backend-java/`)** em Arquitetura Hexagonal com o Simulador Financeiro + JUnit 5 + validação JWT.
4. **Etapa C — Ativar IA em camadas:** Gemini API (Coach + English) → `pgvector` (RAG) → Tools/MCP + Guardrails bancários.

---

## 8. Registro de Decisões (ADRs)

* **ADR-001 (Frontend):** Evoluir de HTML/CSS/JS puro para **Vite + React + TypeScript** em vez de Next.js, preservando deploy estático/PWA simples e separação limpa com o backend Java.
* **ADR-002 (Backend):** Adotar **Java 21 + Spring Boot 3** em **Monólito Modular + Arquitetura Hexagonal** para alinhamento direto com carreira bancária e alta testabilidade.
* **ADR-003 (Dados & Vetores):** Manter **Supabase (Postgres + RLS + `pgvector` + Storage)** como plataforma unificada de dados, evitando gerenciar múltiplos bancos antes da hora.
* **ADR-004 (Segurança de IA):** Toda chave de IA (Gemini) e filtro de PII/LGPD fica **exclusivamente no backend Java** — nunca no frontend.
