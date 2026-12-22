import React, { useEffect, useRef, useState } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (provider: 'google' | 'email', email?: string, password?: string, name?: string) => Promise<void>;
  onRegister: (email: string, password: string, name: string) => Promise<void>;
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
  const emailInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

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
    genericError: 'Não foi possível entrar. Tente novamente.',
  };

  const authenticate = async (provider: 'google' | 'email') => {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      if (provider === 'google') {
        await onLogin('google');
      } else {
        await onLogin('email', email, password);
      }
    } catch (authError) {
      setError(authError instanceof Error && authError.message ? authError.message : t.genericError);
    } finally {
      setLoading(false);
    }
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || (mode === 'register' && !name.trim())) {
      setError(t.requiredFields);
      return;
    }
    if (!emailInputRef.current?.checkValidity()) {
      setError('Digite um endereço de e-mail válido.');
      return;
    }
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin('email', email, password);
      } else {
        await onRegister(email, password, name);
      }
    } catch (authError) {
      setError(authError instanceof Error && authError.message ? authError.message : t.genericError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 z-0 h-full w-full cursor-default"
        aria-label={t.close}
      />
      <div className="relative z-10 bg-ifa-base border-2 border-ifa-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl text-white overflow-y-auto max-h-[90vh]">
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

        <form onSubmit={submitForm} noValidate className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-ifa-neutral uppercase mb-1">
                {t.nameLabel}
              </label>
              <input
                type="text"
                required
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
              required
              ref={emailInputRef}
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
              required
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
          {error && <p role="alert" className="text-sm text-red-300 text-center">{error}</p>}
          <p className="text-xs text-center text-ifa-neutral mt-2">
            {t.or}
          </p>
          <button
            type="button"
            onClick={() => void authenticate('google')}
            disabled={loading}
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
    </div>
  );
};

export default LoginModal;
