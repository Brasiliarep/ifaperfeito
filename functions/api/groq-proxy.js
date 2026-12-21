import { jwtVerify, createRemoteJWKSet } from 'jose';

const FIREBASE_PROJECT_ID = 'ifa-oluwo';
const GROQ_API = 'https://api.groq.com/openai/v1/chat/completions';
const MAX_TOKENS = 8192;
const RATE_LIMIT_WINDOW = 60000;
const RATE_LIMIT_MAX = 30;

const ALLOWED_ORIGINS = [
  'https://ifaoluwo.com',
  'https://www.ifaoluwo.com',
  'https://ifaoluwo.com.br',
  'https://www.ifaoluwo.com.br',
  'http://localhost:3001',
];

const rateLimitMap = new Map();

function getCorsHeaders(request) {
  const origin = request.headers.get('Origin');
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function checkRateLimit(ip) {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now - record.windowStart > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  record.count++;
  if (record.count > RATE_LIMIT_MAX) return false;
  return true;
}

const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

async function verifyFirebaseToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No valid authorization header');
  }
  const token = authHeader.split('Bearer ')[1];
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
    audience: FIREBASE_PROJECT_ID,
  });
  return payload;
}

async function getUserProfile(uid, authHeader) {
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/users/${uid}`;
  const response = await fetch(url, {
    headers: { Authorization: authHeader },
  });
  if (!response.ok) return null;
  const document = await response.json();
  const fields = document.fields || {};
  const readString = (key) => fields[key]?.stringValue || null;
  return {
    role: readString('role'),
    plan: readString('plan'),
  };
}

function validateInput(body) {
  if (!body || typeof body !== 'object') return false;
  if (!body.model || typeof body.model !== 'string') return false;
  if (!Array.isArray(body.messages)) return false;
  if (body.messages.length === 0 || body.messages.length > 50) return false;
  for (const msg of body.messages) {
    if (!msg.role || !['system', 'user', 'assistant'].includes(msg.role)) return false;
    if (!msg.content || typeof msg.content !== 'string') return false;
    // System prompts for IFA can be huge, increasing limit to 50000
    if (msg.content.length > 50000) return false;
  }
  if (body.max_tokens && (typeof body.max_tokens !== 'number' || body.max_tokens > MAX_TOKENS)) {
    return false;
  }
  return true;
}

export async function onRequest(context) {
  const { request, env } = context;
  const headers = getCorsHeaders(request);

  if (request.method === 'OPTIONS') return new Response(null, { headers });
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
  }

  const clientIP = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (!checkRateLimit(clientIP)) {
    return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429, headers });
  }

  let firebasePayload;
  let authHeader;
  try {
    authHeader = request.headers.get('Authorization');
    firebasePayload = await verifyFirebaseToken(authHeader);
  } catch (error) {
    console.error('groq-proxy auth error:', error.message);
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers });
  }

  try {

    const body = await request.json();
    if (!validateInput(body)) {
      return new Response(JSON.stringify({ error: 'Invalid request' }), { status: 400, headers });
    }

    const profile = await getUserProfile(firebasePayload.sub, authHeader);
    const restrictedFeatures = new Set(['ebo', 'magia', 'amuleto', 'akose', 'atendimento', 'print_babalawo']);
    if (restrictedFeatures.has(body.feature) && profile?.role !== 'Babalawo') {
      return new Response(JSON.stringify({ error: 'Forbidden: recurso exclusivo para Babalawo aprovado' }), { status: 403, headers });
    }

    const apiKey = env.GROQ_API_KEY;
    if (!apiKey) {
      const availableKeys = Object.keys(env).filter(k => typeof env[k] === 'string');
      return new Response(JSON.stringify({ 
        error: 'Service unavailable', 
        debug: `GROQ_API_KEY is missing. Available env vars: ${availableKeys.join(', ')}` 
      }), { status: 503, headers });
    }

    const targetModel = (body.model && body.model.includes('llama')) ? 'openai/gpt-oss-120b' : (body.model || 'openai/gpt-oss-120b');

    // O prompt do Oráculo Ifá é muito grande (todos os campos 60+ palavras).
    // 3500-4000 tokens trunca o JSON no meio -> "Unterminated string in JSON".
    // Sobe o teto para 8000 (MAX_TOKENS=8192 já validado acima).
    const requestedTokens = Math.min(body.max_tokens || 8000, 8000);
    const groqBody = {
      model: targetModel,
      messages: body.messages,
      max_tokens: requestedTokens,
      temperature: body.temperature ?? 0.2,
    };
    // Repassa response_format json_object quando o frontend pedir (forceJson).
    // Sem isso o modelo retorna markdown/texto e o JSON.parse quebra.
    if (body.response_format) {
      groqBody.response_format = body.response_format;
    }

    const groqResponse = await fetch(GROQ_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(groqBody),
    });

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error('Groq API error:', groqResponse.status, errText);
      return new Response(JSON.stringify({ error: `Groq AI error (${groqResponse.status}): ${errText}` }), { status: groqResponse.status, headers });
    }

    const data = await groqResponse.json();
    return new Response(JSON.stringify(data), { status: 200, headers });

  } catch (error) {
    console.error('groq-proxy error:', error.message);
    return new Response(JSON.stringify({ error: `Internal server error: ${error.message}` }), { status: 500, headers });
  }
}
