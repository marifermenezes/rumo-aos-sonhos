# Plano de Evolução & Estudos — Rumo aos Sonhos

> **Objetivo duplo:** transformar o **Rumo aos Sonhos** em um app completo, bonito e 100% customizável, enquanto cada nova funcionalidade serve de **laboratório prático** para os estudos de **IA (LLM, RAG, MCP, Agents, Segurança)**, **Java / Spring Boot + Lógica** e **Inglês**.

---

## Visão Geral das Fases

```mermaid
flowchart LR
    F0["Fase 0<br/>Estúdio de Customização<br/>(Cores, Fundo, Fontes, Ícones)"] --> F1["Fase 1<br/>Backend Java + Simulador<br/>(Spring Boot, BigDecimal, JUnit)"]
    F1 --> F2["Fase 2<br/>Coach IA + English Coach<br/>(Gemini API, JSON Estruturado)"]
    F2 --> F3["Fase 3<br/>Diário Inteligente com RAG<br/>(Embeddings + pgvector)"]
    F3 --> F4["Fase 4<br/>Assistente MCP & Guardrails<br/>(Tools, PII/LGPD, Auditoria)"]
```

---

## Fase 0 — Estúdio de Customização ("Deixe o app com a sua cara")

**O que a pessoa vai poder fazer:** abrir uma seção **Personalizar / Estúdio** (pelo menu do perfil ou uma aba dedicada) com **pré-visualização em tempo real** e salvar a própria identidade visual na nuvem.

### Funcionalidades
1. **Paleta de Cores**
   - **Temas prontos (1 clique):**
     - *Vinho & Rosa Pastel* (atual)
     - *Lavanda Suave*
     - *Matcha & Creme*
     - *Café & Terracota*
     - *Azul Noite (Dark Mode)*
   - **Modo Livre:** seletores de cor (`<input type="color">`) para **Cor principal**, **Fundo** e **Cartões**, calculando automaticamente variações suaves e validando contraste para o texto continuar legível.
2. **Plano de Fundo**
   - Opções de estilo: cor sólida, degradê, textura pontilhada/papel.
   - **Ilustração de fundo:** Ramo floral (canto superior), Constelação/estrelas minimalistas, Sem desenho, ou **upload de imagem própria** (com ajuste de opacidade e desfoque).
3. **Fontes (Tipografia)**
   - Combinações curadas carregadas sob demanda do Google Fonts:
     - *Editorial Romântico:* Playfair Display + Josefin Sans + Pinyon Script (atual)
     - *Moderno Limpo:* Plus Jakarta Sans + Inter
     - *Clássico Literário:* Cormorant Garamond + Lato
     - *Minimal Tech:* Space Grotesk + DM Sans
4. **Ícones, Mascote e Estilo dos Cartões**
   - **Mascote da tela de boas-vindas/login:** Coelhinho, Flor botânica, Borboleta, Estrela, Nenhum, ou upload próprio.
   - **Estilo visual dos cartões:** cantos super arredondados vs. retos, com sombra suave vs. borda minimalista.
   - **Pacote/cor dos ícones:** preenchidos no tom do tema, monocromáticos ou coloridos em tons pastéis.
5. **Persistência sem "piscar" tela**
   - Nova coluna `theme jsonb` na tabela `profiles` do Supabase (`migration-003.sql`).
   - Espelho no `localStorage` só para aplicar as variáveis CSS instantaneamente antes mesmo do Supabase responder.

### O que você aprende aqui
- CSS Custom Properties dinâmicas (`document.documentElement.style.setProperty`) e contraste de acessibilidade (WCAG).
- Modelagem semiestruturada com **`JSONB` no Postgres (Supabase)**.
- Otimização de carregamento de fontes e imagens no navegador.

---

## Fase 1 — Backend em Java (Spring Boot) + Simulador Financeiro

**Foco de estudo:** Java moderno, lógica de programação, testes unitários e arquitetura de banco.

### Funcionalidades
- Novo módulo `backend-java/` em **Java 21 + Spring Boot 3**.
- **Simulador de Metas de Economia** na aba *Sonhos & Economias*:
  - Calcula em quantos meses você atinge a meta com base no aporte mensal e rendimento estimado (ex.: CDI/Selic ou renda fixa).
  - Conversão de meta para moeda estrangeira (**BRL → EUR / USD / CAD**) para acompanhar o sonho de morar fora.
- **Segurança:** validação do **JWT do Supabase** no Spring Security para garantir que o backend só responda para o usuário autenticado.

### O que você aprende aqui
- `BigDecimal` e `RoundingMode` (padrão obrigatório em bancos para dinheiro).
- `Records`, `Streams`, DTOs e tratamento global de exceções (`@RestControllerAdvice`).
- **Testes unitários e de integração** com **JUnit 5 + Mockito**.
- Arquitetura em camadas (*Controller → Service → Repository*) e CORS.

---

## Fase 2 — Coach Semanal & English Coach com IA (Gemini API)

**Foco de estudo:** LLM via API, Prompt Engineering, Structured Outputs e prática diária de Inglês.

### Funcionalidades
1. **Resumo Inteligente da Semana (aba Evolução):**
   - Botão **"Analisar minha semana"**: o backend Java lê seus últimos 7 dias (`habit_logs`, `moods`, `notes`), envia ao Gemini e recebe um **JSON estruturado** com:
     - `resumo` (o que foi bem)
     - `padrao_identificado` (ex.: *"Nos dias em que você estudou de manhã, seu humor foi 8+"*)
     - `proximo_passo` (1 ajuste simples para a próxima semana)
2. **English Coach (aba Hábito → Notas):**
   - Toggle **"Praticar inglês nesta nota"**: você escreve como foi o dia em inglês e a IA devolve a frase corrigida, uma forma mais natural e 1 dica curta de gramática/vocabulário.
   - Salva automaticamente os aprendizados em uma lista pessoal de vocabulário (`vocab`).

### O que você aprende aqui
- Integração com **Gemini API** (via **Spring AI** ou `RestClient`).
- *System prompt*, `temperature`, *few-shot prompting* e **Structured Outputs (JSON Schema)**.
- Controle de erros, timeout e fallback quando a IA estiver indisponível.

---

## Fase 3 — "Pergunte para o seu Diário" com RAG (`pgvector`)

**Foco de estudo:** Embeddings, Banco Vetorial e RAG fim a fim (o padrão mais usado em empresas).

### Funcionalidades
- Campo de pergunta na aba **Hábito / Evolução**:
  - Ex.: *"O que mais me travou nos estudos de Java?"* ou *"Quando meu humor esteve melhor no último mês?"*
- A resposta traz **citações reais das suas datas e notas** (*grounding*), sem inventar fatos.

### Arquitetura no próprio Supabase
1. Ativar a extensão `pgvector` no Supabase (`create extension if not exists vector;`).
2. Criar tabela `note_embeddings (id, user_id, note_id, content, embedding vector(768), day)` com RLS ativado.
3. Criar função SQL `match_notes` (busca por similaridade de cosseno filtrada por `auth.uid()`).
4. Ao criar uma nota, o backend gera o embedding com a API do Gemini e grava no Supabase.
5. Na pergunta, busca os top-5 trechos mais relevantes e monta o prompt de RAG com regra estrita de citação.

### O que você aprende aqui
- Embeddings, similaridade de cosseno, busca semântica vs. palavra-chave.
- Chunking, metadados, *top-k*, *grounding* e avaliação básica de qualidade de RAG.

---

## Fase 4 — Assistente com Tools / MCP & Segurança Bancária

**Foco de estudo:** Function Calling, MCP (Model Context Protocol), Agents e Guardrails (diferencial de engenharia em banco).

### Funcionalidades
- Um chat/assistente no app capaz de **executar ações reais** via *tools* ou servidor **MCP**:
  - `consultarProgresso(dias)`
  - `simularMeta(goalId, aporteMensal, taxaAnual)`
  - `sugerirHabito(objetivo)`
  - `prepararDeposito(goalId, valor)` *(sempre pedindo confirmação na tela antes de gravar!)*
- **Camada de Segurança Bancária (Guardrails):**
  - Detector/mascaramento de **PII / LGPD** (e-mail, CPF, telefone) antes de enviar qualquer texto ao LLM.
  - Proteção básica contra *prompt injection*.
  - **Human-in-the-loop:** nenhuma ação que altera dinheiro/banco de dados acontece sem botão de confirmação.
  - **Auditoria:** tabela `ai_audit_logs` registrando ação, latência e uso de tokens.

### O que você aprende aqui
- Como funciona um agente (loop *pensar → chamar tool → observar → responder*).
- Arquitetura **MCP** (Host, Client, Server, Tools, Resources).
- Governança, privacidade, LGPD e observabilidade de IA em produção.

---

## To-Do Geral (Atualizável)

> Marque com `[x]` conforme formos concluindo cada etapa!

### Fase 0 — Estúdio de Customização + Migração Vite + React + TypeScript
- [x] Migrar front-end para Vite + React 19 + TypeScript + `vite-plugin-pwa`
- [x] Criar migração `supabase/migration-003.sql` adicionando `theme jsonb` em `profiles`
- [x] Mapear todas as cores, fontes e raios de borda para variáveis CSS configuráveis em `src/styles/app.css`
- [x] Criar 5 temas prontos (*Vinho & Rosa*, *Lavanda*, *Matcha*, *Café*, *Azul Noite*)
- [x] Criar tela/modal **Estúdio de Aparência** com preview ao vivo:
  - [x] Escolha de paleta (presets + seletor de cor livre + cálculo automático de contraste)
  - [x] Escolha de plano de fundo (floral, estrelas, limpo ou foto própria com opacidade)
  - [x] Escolha de combinação de fontes (*Editorial*, *Moderno*, *Clássico*, *Minimal Tech*)
  - [x] Escolha de mascote/ilustração e estilo das bordas dos cartões
- [x] Salvar e sincronizar o tema no Supabase (`profiles.theme`) + cache instantâneo local
- [ ] Rodar `supabase/migration-003.sql` no SQL Editor do Supabase e testar no celular (PWA)

### Fase 1 — Backend Java + Simulador Financeiro
- [x] Criar projeto `backend-java` com Spring Boot 3 + Java 21 (Arquitetura Hexagonal)
- [x] Implementar cálculo de projeção de metas e juros compostos com `BigDecimal` + `RoundingMode.HALF_EVEN`
- [x] Integrar cotação de moeda (`EUR`, `USD`, `CAD`, `GBP`) via Frankfurter API com fallback gracioso
- [x] Escrever testes unitários e de controller com JUnit 5 + Mockito + MockMvc
- [x] Configurar validação do JWT do Supabase no Spring Security (JWKS) + erros RFC 7807 (`ProblemDetail`)
- [x] Conectar o simulador na aba **Sonhos & Economias** do app (com fallback local quando API offline)

### Fase 2 — Coach Semanal & English Coach (Gemini API)
- [ ] Configurar chamada à API do Gemini no backend Java (chave segura em variável de ambiente)
- [ ] Criar endpoint `POST /api/ai/weekly-review` com saída em JSON estruturado
- [ ] Adicionar cartão **"Analisar minha semana"** na aba Evolução
- [ ] Criar endpoint `POST /api/ai/english-coach` para corrigir notas em inglês
- [ ] Criar tabela `vocab` no Supabase e exibir lista de frases/palavras aprendidas

### Fase 3 — Diário Inteligente com RAG (`pgvector`)
- [ ] Ativar extensão `pgvector` e criar tabela `note_embeddings` + RLS no Supabase
- [ ] Criar função RPC `match_notes` (similaridade de cosseno por `auth.uid()`)
- [ ] Gerar e salvar embedding automaticamente ao criar uma nota
- [ ] Criar endpoint `POST /api/ai/ask-journal` (RAG com citações de data)
- [ ] Adicionar barra **"Pergunte ao seu diário"** na aba Hábito

### Fase 4 — Assistente MCP & Guardrails Bancários
- [ ] Definir tools (`consultarProgresso`, `simularMeta`, `prepararDeposito`)
- [ ] Implementar filtro de mascaramento de PII/LGPD antes do envio ao LLM
- [ ] Implementar confirmação humana (*human-in-the-loop*) na UI para ações de escrita
- [ ] Criar tabela `ai_audit_logs` para observabilidade (latência, tool, tokens)
- [ ] Criar servidor MCP experimental conectado às tools do projeto

---

## Diário de Aprendizados

| Data | Fase | O que eu implementei | Conceito que aprendi |
|---|---|---|---|
| 16/12/2026 | Base | App PWA + Supabase (Auth + RLS) + GitHub Pages | Postgres, RLS, JWT/Auth, PWA, Service Worker |
| 16/12/2026 | Fase 0 | Migração Vite + React + TypeScript + Estúdio de Customização + CI/CD Pages | Componentização React, TypeScript strict, CSS Custom Properties, JSONB, GitHub Actions |
| 16/12/2026 | Fase 1 | Backend Java 21 + Spring Boot 3 (Hexagonal) + Simulador Financeiro + JUnit 5/Mockito | Arquitetura Hexagonal, BigDecimal/HALF_EVEN, RFC 7807 ProblemDetail, JWT JWKS, Testes |
| — | Fase 2 | | |
| — | Fase 3 | | |
| — | Fase 4 | | |
