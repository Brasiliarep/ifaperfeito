import React from 'react';

interface StoreProps {
  onBack: () => void;
}

const Store: React.FC<StoreProps> = ({ onBack }) => {
  const t = {
    title: 'Loja Ifá Oluwo',
    subtitle: 'Pague com Pix, Cartão ou PayPal',
    pixTitle: 'Pix',
    pixDescription: 'Pagamento instantâneo via Pix (Boleto direto) - Chave: contato@ifaoluwo.com.br',
    cardTitle: 'Cartão de Crédito',
    cardDescription: 'Visa, Mastercard, Elo, Hipercard - Parcelamento em até 6x',
    paypalTitle: 'PayPal',
    paypalDescription: 'Pague com sua conta PayPal internacionalmente',
    price: 'R$ 99,00',
    annualPrice: 'R$ 189,00',
    receiveTitle: 'Recebedor',
    receiveName: 'IFA OLUWO GUIA',
    receiveCnpj: 'CNPJ: 00.000.000/0001-00',
    buyBtn: 'Comprar Agora',
    backBtn: 'Voltar',
    note: 'O valor é exibido antes do pagamento. O recebedor exibe a marca Ifá Oluwo.',
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col p-4 md:p-8 bg-ifa-base-dark text-white overflow-y-auto">
      <button onClick={onBack} className="mb-6 text-ifa-neutral hover:text-white flex items-center gap-2">
        ← {t.backBtn}
      </button>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-ifa-gold mb-2 uppercase">{t.title}</h1>
        <p className="text-ifa-neutral mb-8">{t.subtitle}</p>

        <div className="space-y-6">
          {/* PIX */}
          <div className="bg-ifa-base border-2 border-ifa-gold rounded-2xl p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-ifa-gold mb-2 flex items-center gap-3 uppercase">
              💙 {t.pixTitle}
            </h2>
            <p className="text-ifa-neutral mb-4">{t.pixDescription}</p>
            <div className="bg-ifa-base-dark border border-ifa-border rounded-xl p-4 mb-4">
              <p className="text-xs font-bold text-ifa-neutral uppercase mb-2">Chave Pix</p>
              <p className="text-lg font-mono text-ifa-text">contato@ifaoluwo.com.br</p>
            </div>
            <div className="space-y-2">
              <p className="text-lg font-bold text-ifa-text">{t.price}</p>
              <p className="text-sm text-ifa-neutral">Plano Estudante - Acesso vitalício</p>
            </div>
            <button className="w-full py-3 bg-ifa-gold text-ifa-base font-bold rounded-xl uppercase tracking-widest hover:opacity-90 transition-all">
              {t.buyBtn} - Pix
            </button>
          </div>

          {/* CARTÃO */}
          <div className="bg-ifa-base border-2 border-ifa-border rounded-2xl p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-ifa-gold mb-2 flex items-center gap-3 uppercase">
              💳 {t.cardTitle}
            </h2>
            <p className="text-ifa-neutral mb-4">{t.cardDescription}</p>
            <div className="space-y-2">
              <p className="text-lg font-bold text-ifa-text">{t.price}</p>
              <p className="text-sm text-ifa-neutral">Parcelável em até 6x sem juros</p>
            </div>
            <button className="w-full py-3 bg-ifa-base border border-ifa-border text-ifa-gold font-bold rounded-xl uppercase tracking-widest hover:bg-ifa-surface transition-all">
              {t.buyBtn} - Cartão
            </button>
          </div>

          {/* PAYPAL */}
          <div className="bg-ifa-base border-2 border-ifa-border rounded-2xl p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-ifa-gold mb-2 flex items-center gap-3 uppercase">
              P {t.paypalTitle}
            </h2>
            <p className="text-ifa-neutral mb-4">{t.paypalDescription}</p>
            <div className="space-y-2">
              <p className="text-lg font-bold text-ifa-text">{t.annualPrice}</p>
              <p className="text-sm text-ifa-neutral">Plano Premium - Assinatura anual</p>
            </div>
            <button className="w-full py-3 bg-ifa-base border border-ifa-border text-ifa-gold font-bold rounded-xl uppercase tracking-widest hover:bg-ifa-surface transition-all">
              {t.buyBtn} - PayPal
            </button>
          </div>
        </div>

        <div className="mt-8 p-4 bg-ifa-base border border-ifa-border rounded-xl text-center">
          <p className="text-xs font-bold text-ifa-gold uppercase mb-2">{t.receiveTitle}</p>
          <p className="text-lg font-bold text-ifa-text">{t.receiveName}</p>
          <p className="text-xs text-ifa-neutral">{t.receiveCnpj}</p>
          <p className="text-xs text-ifa-neutral mt-3 italic">{t.note}</p>
        </div>
      </div>
    </div>
  );
};

export default Store;
