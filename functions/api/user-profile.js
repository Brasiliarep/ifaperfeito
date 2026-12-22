import { createRemoteJWKSet, jwtVerify } from 'jose';

const FIREBASE_PROJECT_ID = 'ifa-oluwo';
const ALLOWED_ORIGINS = new Set([
  'https://ifaoluwo.com',
  'https://www.ifaoluwo.com',
  'https://ifaoluwo.com.br',
  'https://www.ifaoluwo.com.br',
  'http://localhost:3001',
]);
const VALID_PLANS = new Set(['student_monthly', 'pro_monthly', 'pro_semester', 'pro_annual']);
const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

function getHeaders(request) {
  const origin = request.headers.get('Origin');
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Authorization';
  }
  return headers;
}

async function verifyFirebaseToken(authHeader) {
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('unauthorized');
  }
  const token = authHeader.slice('Bearer '.length);
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
    audience: FIREBASE_PROJECT_ID,
  });
  return payload;
}

export async function onRequest({ request }) {
  const headers = getHeaders(request);
  const origin = request.headers.get('Origin');

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return new Response(JSON.stringify({ error: 'Origin not allowed' }), { status: 403, headers });
  }
  if (request.method === 'OPTIONS') return new Response(null, { headers });
  if (request.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
  }

  try {
    const authHeader = request.headers.get('Authorization');
    const caller = await verifyFirebaseToken(authHeader);
    if (typeof caller.sub !== 'string') {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers });
    }

    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/users/${encodeURIComponent(caller.sub)}`;
    const response = await fetch(url, { headers: { Authorization: authHeader } });
    if (response.status === 404) {
      return Response.json({ role: 'Estudante', plan: 'free' }, { headers });
    }
    if (!response.ok) {
      console.error('user-profile Firestore lookup failed:', response.status);
      return new Response(JSON.stringify({ error: 'Profile unavailable' }), { status: 502, headers });
    }

    const document = await response.json();
    const fields = document.fields || {};
    const profile = {
      role: fields.role?.stringValue === 'Babalawo' ? 'Babalawo' : 'Estudante',
      plan: VALID_PLANS.has(fields.plan?.stringValue) ? fields.plan.stringValue : 'free',
    };
    if (typeof fields.name?.stringValue === 'string') profile.name = fields.name.stringValue;
    if (typeof fields.validUntil?.stringValue === 'string') profile.validUntil = fields.validUntil.stringValue;
    return Response.json(profile, { headers });
  } catch (error) {
    console.error('user-profile request failed.');
    const status = error?.message === 'unauthorized' ? 401 : 502;
    return new Response(
      JSON.stringify({ error: status === 401 ? 'Unauthorized' : 'Profile unavailable' }),
      { status, headers }
    );
  }
}
