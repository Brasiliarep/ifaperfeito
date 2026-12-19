# Contexto — Debug Oráculos / Jogos (22/09/2026)

## Onde paramos
Usuário reportou: "jogos usando os oráculos estão vindo errado".
Perguntou se consigo entrar na Cloudflare para ver o erro.

## O que já foi investigado
- Não tenho acesso ao painel Cloudflare — explicado ao usuário.
- Testes externos feitos:
  - `POST https://ifaoluwo.com/api/groq-proxy` sem token → `{"error":"Unauthorized"}` (esperado, function no ar).
  - `OPTIONS` → 200 com CORS `Access-Control-Allow-Origin: https://ifaoluwo.com`.
- Arquivos lidos:
  - `functions/api/groq-proxy.js` (auth Firebase via jose, rate limit 30/min, GROQ_API_KEY do env, model `openai/gpt-oss-120b`, max_tokens 8000)
  - `functions/api/activate-subscription.js`
  - `functions/_middleware.js`
  - `services/geminiService.ts` / `src/services/geminiService.ts` (callGroq só usa proxy em prod, exige Firebase ID Token, response_format comentado linha 118)
  - `src/utils/oduLogic.ts` (SIGN_NAMES ok 0-15, COWRIE_COUNT_TO_ODU com nomes com parênteses)
  - `data/oduLibrary.ts`, `package.json` (tem `jose`), `vite.config.ts`

## Hipóteses levantadas (causas de "vir errado" = fallback genérico `[ERRO:...]` / `[Sem conexão]`)
1. 401 `groq-proxy auth error` — sem login Firebase / token expirado / project ID `ifa-oluwo` divergente.
2. 503 `GROQ_API_KEY is missing` — env var não setada em Pages → Production.
3. 400 `Invalid request` — content > 50000 chars (system + libraryContext + JSON gigante).
4. Erro Groq repassado (`Groq AI error (status)`) — quota, model, max_tokens 8000, JSON truncado sem `response_format: json_object`.
5. CORS — `ALLOWED_ORIGINS` não inclui `*.pages.dev`; projeto `ifaaluwo` vs domínio `ifaoluwo.com`.
6. Nomes Merindilogun com parênteses (`Ejiogbe (Alafia)`, `Ejioko (Otura Meji)`) quebram `searchLibrary()` → resposta genérica.

## Pedido ao usuário (aguardando resposta)
1. O que é "errado"? Odu trocado ou texto `[ERRO:...]`/genérico?
2. Log do console (F12) — `Proxy Backend falhou com status XXX`?
3. Trecho do log Cloudflare: Pages > ifaaluwo > Logs > Functions, filtrar `groq-proxy` (`groq-proxy auth error`, `Groq API error:`, `GROQ_API_KEY is missing`).

## Próximo passo planejado
Com as respostas acima, corrigir código (CORS + response_format + nomes Merindilogun + validação de input).
