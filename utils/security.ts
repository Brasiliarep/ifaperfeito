// Security Utilities to deter casual copying and cloning

export const initSecurity = () => {
    // Sem bypass: não desativa em desenvolvimento, nem via admin=true ou ifa_dev_mode.
    // Bloqueio de F12/botão direito não é segurança de verdade, apenas inibe cópia casual.

    // 1. Disable Right Click
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        return false;
    });

    // 2. Disable Keyboard Shortcuts for DevTools
    document.addEventListener('keydown', (e) => {
        // F12
        if (e.key === 'F12') {
            e.preventDefault();
            return false;
        }
        // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
        if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) {
            e.preventDefault();
            return false;
        }
        // Ctrl+U (View Source)
        if (e.ctrlKey && e.key === 'u') {
            e.preventDefault();
            return false;
        }
    });
};

export const checkDomainLock = (): boolean => {
    // Sem bypass: não libera por desenvolvimento, admin=true ou ifa_dev_mode.
    // Domínios de produção reais do Ifá Oluwo.
    const ALLOWED_DOMAINS = [
        'ifaoluwo.com',
        'www.ifaoluwo.com',
        'ifaoluwo.com.br',
        'www.ifaoluwo.com.br',
    ];

    const currentDomain = window.location.hostname;

    // Desenvolvimento local permitido apenas quando executado em localhost direto
    if (currentDomain === 'localhost' || currentDomain === '127.0.0.1') return true;

    // Simple check - allows subdomains
    const isAllowed = ALLOWED_DOMAINS.some(d => currentDomain.includes(d));

    return isAllowed;
};
