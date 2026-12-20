import React, { useEffect, useState } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (provider: 'google' | 'email', email?: string, password?: string, name?: string) => void;
  onRegister: (email: string, password: string, name: string) => void;
}

const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLogin,
  onRegister,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!isOpen) return null;

  const t = {
    loginTitle: 'Entrar no Ifá Oluwo',
    registerTitle: 'Criar sua conta',
    emailLabel: 'E-mail',
    passwordLabel: 'Senha',
    nameLabel: 'Nome completo',
    googleBtn: 'Entrar com o Google',
    emailBtn: 'Entrar com e-mail',
    registerBtn: 'Criar conta',
    switchToRegister: 'Não tem conta? Cadastre-se',
    switchToLogin: 'Já tem conta? Entre aqui',
    close: 'Fechar (Esc)',
    or: 'ou',
    requiredFields: 'Preencha todos os campos.',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-ifa-base border-2 border-ifa-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl text-white relative overflow-y-auto max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-ifa-neutral hover:text-white z-10"
          aria-label={t.close}
        >
          ✕
        </button>
        <h2 className="text-2xl font-serif font-bold text-ifa-gold mb-6 text-center uppercase">
          {mode === 'login' ? t.loginTitle : t.registerTitle}
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!email || !password || (mode === 'register' && !name)) {
              alert(t.requiredFields);
              return;
            }
            setLoading(true);
            if (mode === 'login') {
              onLogin('email', email, password);
            } else {
              onRegister(email, password, name);
            }
            setLoading(false);
          }}
          className="space-y-4"
        >
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-ifa-neutral uppercase mb-1">
                {t.nameLabel}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.nameLabel}
                className="w-full bg-ifa-base-dark border border-ifa-border rounded-lg p-3 text-white outline-none focus:border-ifa-gold"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-ifa-neutral uppercase mb-1">
              {t.emailLabel}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailLabel}
              className="w-full bg-ifa-base-dark border border-ifa-border rounded-lg p-3 text-white outline-none focus:border-ifa-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-ifa-neutral uppercase mb-1">
              {t.passwordLabel}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.passwordLabel}
              className="w-full bg-ifa-base-dark border border-ifa-border rounded-lg p-3 text-white outline-none focus:border-ifa-gold"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-bold text-lg uppercase tracking-widest transition-all ${
              loading ? 'bg-ifa-neutral opacity-60 cursor-not-allowed' : 'bg-ifa-gold text-ifa-base hover:bg-ifa-surface'
            }`}
          >
            {loading ? 'Aguarde...' : mode === 'login' ? t.emailBtn : t.registerBtn}
          </button>
          <p className="text-xs text-center text-ifa-neutral mt-2">
            {t.or}
          </p>
          <button
            type="button"
            onClick={() => onLogin('google')}
            className="w-full py-3 rounded-lg border border-ifa-gold font-bold text-ifa-gold uppercase tracking-widest hover:bg-ifa-gold hover:text-ifa-base transition-all"
          >
            {t.googleBtn}
          </button>
        </form>

        <p className="text-center mt-6 text-xs text-ifa-neutral">
          {mode === 'login'
            ? `${t.switchToRegister} `
            : `${t.switchToLogin} `}
          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="text-ifa-gold font-bold underline hover:text-ifa-white"
          >
            {mode === 'login' ? t.switchToRegister : t.switchToLogin}
          </button>
        </p>
      </div>
      {/* Fechar clicando fora */}
      <button onClick={onClose} className="absolute inset-0" />
    </div>
  );
};

export default LoginModal;
