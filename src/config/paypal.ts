const env = (import.meta as any).env || {};

export const PAYPAL_CLIENT_ID: string = env.VITE_PAYPAL_CLIENT_ID || '';

export const PAYPAL_PLAN_IDS = {
  estudante_brl: env.VITE_PAYPAL_PLAN_ESTUDANTE_BRL || '',
  estudante_usd: env.VITE_PAYPAL_PLAN_ESTUDANTE_USD || '',
  mensal_brl: env.VITE_PAYPAL_PLAN_MENSAL_BRL || '',
  mensal_usd: env.VITE_PAYPAL_PLAN_MENSAL_USD || '',
  anual_brl: env.VITE_PAYPAL_PLAN_ANUAL_BRL || '',
  anual_usd: env.VITE_PAYPAL_PLAN_ANUAL_USD || '',
};

export const PAYPAL_SANDBOX_CONFIGURED = env.VITE_PAYPAL_ENV === 'sandbox'
  && Boolean(PAYPAL_CLIENT_ID)
  && Object.values(PAYPAL_PLAN_IDS).every(Boolean);
