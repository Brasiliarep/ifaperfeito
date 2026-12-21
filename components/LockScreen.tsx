
import React, { useState, useEffect } from 'react';
import { Lock, ShieldAlert } from 'lucide-react';

const LockScreen = ({ onUnlock }: { onUnlock: () => void }) => {
    const [clickCount, setClickCount] = useState(0);

    // Lógica de desbloqueio — apenas o botão explícito do cadeado, sem modo desenvolvedor oculto.
    const handleUnlockAttempt = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const newCount = clickCount + 1;
        setClickCount(newCount);

        // Reseta contagem se parar de clicar por 2 segundos
        const timer = setTimeout(() => setClickCount(0), 2000);
        return () => clearTimeout(timer);
    };

    return (
        <div className="fixed inset-0 z-[9999] bg-[#1a1510] text-[#F5F5DC] flex flex-col items-center justify-center font-serif p-6 text-center overflow-y-auto select-none touch-manipulation">
            <div className="max-w-3xl w-full flex flex-col items-center">

                {/* ÁREA DE DESBLOQUEIO (BOTÃO EXPLÍCITO) */}
                <button
                    onClick={handleUnlockAttempt}
                    onTouchStart={handleUnlockAttempt}
                    className="mb-6 p-4 rounded-full bg-black/40 border border-[#D4AF37]/30 hover:bg-[#D4AF37]/20 active:scale-95 transition-all"
                    title="Área de Segurança"
                >
                    <Lock size={48} className="text-[#a8a29e]" />
                </button>

                <h1 className="text-4xl md:text-5xl text-[#D4AF37] font-bold mb-4 uppercase tracking-widest">
                    Acesso Restrito
                </h1>

                <p className="text-[#a8a29e] font-sans text-lg mb-8 max-w-xl mx-auto leading-relaxed">
                    Este sistema é protegido. Entre com seu cadastro de Babalawo aprovado para continuar.
                </p>

                <div className="text-[#5D4037] font-sans text-xs flex flex-col items-center gap-2">
                    <ShieldAlert size={24} />
                    <p>Desenvolvido por Babalawo Ifálore • Todos os direitos reservados.</p>
                    <p className="opacity-50">ID: {window.location.hostname}</p>
                </div>
            </div>
        </div>
    );
};

export default LockScreen;
