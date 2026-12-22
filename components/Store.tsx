import React from 'react';
import { PRICING } from '../src/config/pricing';
import { PAYPAL_SANDBOX_CONFIGURED } from '../src/config/paypal';

interface StoreProps {
  onBack: () => void;
  onOpenPayPal: () => void;
}

const Store: React.FC<StoreProps> = ({ onBack, onOpenPayPal }) => {
  const t = {
    title: 'Loja Ifá Oluwo',
    subtitle: 'Assinaturas disponíveis pelo PayPal',
    buyBtn: 'Comprar Agora',
    backBtn: 'Voltar',
    month: 'mês',
    year: 'ano',
  };

  const plans = [
    { ...PRICING.estudante, key: 'estudante' },
    { ...PRICING.mensal, key: 'mensal' },
    { ...PRICING.anual, key: 'anual' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col p-4 md:p-8 bg-ifa-base-dark text-white overflow-y-auto">
      <button onClick={onBack} className="mb-6 text-ifa-neutral hover:text-white flex items-center gap-2">
        ← {t.backBtn}
      </button>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-ifa-gold mb-2 uppercase">{t.title}</h1>
        <p className="text-ifa-neutral mb-8">{t.subtitle}</p>

        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.key} className="bg-ifa-base border border-ifa-border rounded-2xl p-6 shadow-xl flex flex-col">
              <h2 className="text-xl font-bold text-ifa-gold mb-3">{plan.name}</h2>
              <p className="text-2xl font-bold text-ifa-text">R$ {plan.brl}</p>
              <p className="text-sm text-ifa-neutral mb-5">por {plan.interval === 'year' ? t.year : t.month}</p>
              <button
                onClick={onOpenPayPal}
                disabled={!PAYPAL_SANDBOX_CONFIGURED}
                className="mt-auto w-full py-3 bg-ifa-base border border-ifa-border text-ifa-gold font-bold rounded-xl uppercase tracking-widest hover:bg-ifa-surface transition-all disabled:cursor-not-allowed disabled:opacity-50"
              >
                {PAYPAL_SANDBOX_CONFIGURED ? t.buyBtn : 'Checkout sandbox indisponível'}
              </button>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-ifa-neutral">A cobrança e a periodicidade são apresentadas pelo PayPal antes da confirmação.</p>
      </div>
    </div>
  );
};

export default Store;
