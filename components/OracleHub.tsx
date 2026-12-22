
import React, { useState } from 'react';
import { ArrowLeft, CircleDot, Hand, GripHorizontal, CheckSquare, Hexagon, RotateCcw } from 'lucide-react';
import { OduInfo, OpeleState, SeedState } from '../types';
import ObiDivination from './ObiDivination';
import IboOracle from './IboOracle';
import IkinDivination from './IkinDivination';
import ItaAssistant from './ItaAssistant';
import OpeleSeed from './OpeleSeed';
import OponIfaBoard from './OponIfaBoard';
import OduMandala from './OduMandala';
import { calculateOdu } from '../utils/oduLogic';

type OracleView = 'menu' | 'obi' | 'ibo' | 'ikin' | 'ita' | 'opele' | 'opon' | 'mandala';
type OracleMarks = {
    rightLeg: (SeedState | null)[];
    leftLeg: (SeedState | null)[];
};

const EMPTY_OPELE = (): OracleMarks => ({
    rightLeg: [null, null, null, null],
    leftLeg: [null, null, null, null],
});

const OracleHub = ({
    onBack,
    initialOracle = 'menu',
}: {
    onBack: () => void;
    initialOracle?: 'menu' | 'opele' | 'opon' | 'mandala';
}) => {
    const [activeOracle, setActiveOracle] = useState<OracleView>(initialOracle);
    const [marks, setMarks] = useState<OracleMarks>(EMPTY_OPELE);
    const [iboResult, setIboResult] = useState<{ type: 'ire' | 'osogbo', detail: string } | null>(null);

    const toggleMark = (leg: 'right' | 'left', index: number) => {
        setMarks(current => {
            const key = leg === 'right' ? 'rightLeg' : 'leftLeg';
            const nextLeg = [...current[key]];
            const state = nextLeg[index];
            nextLeg[index] = state === null ? 'open' : state === 'open' ? 'closed' : 'open';
            return { ...current, [key]: nextLeg };
        });
    };

    const castMarks = () => {
        setMarks({
            rightLeg: Array.from({ length: 4 }, () => Math.random() > 0.5 ? 'open' : 'closed'),
            leftLeg: Array.from({ length: 4 }, () => Math.random() > 0.5 ? 'open' : 'closed'),
        });
    };

    const getCompletedOdu = (): OduInfo | null => {
        if (![...marks.rightLeg, ...marks.leftLeg].every((mark): mark is SeedState => mark !== null)) return null;
        const rightLeg = marks.rightLeg as [SeedState, SeedState, SeedState, SeedState];
        const leftLeg = marks.leftLeg as [SeedState, SeedState, SeedState, SeedState];
        const opele: OpeleState = { rightLeg, leftLeg };
        return calculateOdu(opele);
    };

    const handleIboComplete = (result: { type: 'ire' | 'osogbo', detail: string }) => {
        setIboResult(result);
        setActiveOracle('menu');
    };

    if (activeOracle === 'opele') {
        const odu = getCompletedOdu();
        return (
            <div className="min-h-screen bg-ifa-base-dark text-ifa-text p-4 md:p-8">
                <div className="mx-auto max-w-lg">
                    <button onClick={() => setActiveOracle('menu')} className="mb-6 text-ifa-neutral hover:text-ifa-text"><ArrowLeft size={24} /></button>
                    <h2 className="text-center text-2xl font-serif text-ifa-gold mb-2">Opele Ifá</h2>
                    <p className="text-center text-sm text-ifa-neutral mb-6">O jogo começa sem marcas. Toque as sementes para selecionar ou use o botão de lançamento.</p>
                    <div className="grid grid-cols-2 gap-10 justify-items-center bg-ifa-base border border-ifa-border rounded-2xl p-6">
                        <div className="flex flex-col items-center gap-3">
                            <h3 className="text-xs font-bold uppercase text-ifa-gold">Otun (Direita)</h3>
                            {marks.rightLeg.map((state, index) => (
                                <OpeleSeed key={`right-${index}`} position={index} state={state} onClick={() => toggleMark('right', index)} />
                            ))}
                        </div>
                        <div className="flex flex-col items-center gap-3">
                            <h3 className="text-xs font-bold uppercase text-ifa-gold">Osi (Esquerda)</h3>
                            {marks.leftLeg.map((state, index) => (
                                <OpeleSeed key={`left-${index}`} position={index} state={state} onClick={() => toggleMark('left', index)} />
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-3 mt-6">
                        <button onClick={castMarks} className="flex-1 rounded-lg bg-ifa-gold py-3 font-bold text-ifa-base">Jogar Opele</button>
                        <button onClick={() => setMarks(EMPTY_OPELE())} className="rounded-lg border border-ifa-border px-4 text-ifa-neutral" aria-label="Limpar marcas">
                            <RotateCcw size={18} />
                        </button>
                    </div>
                    {odu && <p className="mt-5 text-center text-lg font-serif text-ifa-gold">Odu: {odu.name}</p>}
                </div>
            </div>
        );
    }

    if (activeOracle === 'opon') {
        return (
            <div className="min-h-screen bg-ifa-base-dark text-ifa-text p-4 md:p-8">
                <div className="mx-auto max-w-3xl">
                    <div className="flex items-center justify-between mb-4">
                        <button onClick={() => setActiveOracle('menu')} className="text-ifa-neutral hover:text-ifa-text"><ArrowLeft size={24} /></button>
                        <h2 className="text-2xl font-serif text-ifa-gold">Opon Ifá</h2>
                        <button onClick={() => setMarks(EMPTY_OPELE())} className="text-xs text-ifa-neutral underline">Limpar jogo</button>
                    </div>
                    <p className="text-center text-sm text-ifa-neutral mb-4">O tabuleiro inicia vazio. Complete o ritual e toque nas marcas para montar o jogo.</p>
                    <OponIfaBoard opele={marks} onToggle={toggleMark} />
                </div>
            </div>
        );
    }

    if (activeOracle === 'mandala') {
        return (
            <OduMandala
                odu={{ name: 'Ejiogbe', isMeji: true, binaryRepresentation: 'I I I I' }}
                onBack={() => setActiveOracle('menu')}
            />
        );
    }

    if (activeOracle === 'obi') return <ObiDivination onBack={() => setActiveOracle('menu')} />;
    if (activeOracle === 'ibo') return <IboOracle onBack={() => setActiveOracle('menu')} onComplete={handleIboComplete} />;
    if (activeOracle === 'ikin') return <IkinDivination onBack={() => setActiveOracle('menu')} />;
    if (activeOracle === 'ita') return <ItaAssistant onBack={() => setActiveOracle('menu')} />;

    return (
        <div className="min-h-screen bg-ifa-base-dark text-ifa-text p-4 md:p-8 flex flex-col items-center">
            <div className="w-full max-w-md flex items-center justify-between mb-8">
                <button onClick={onBack} className="text-ifa-neutral hover:text-ifa-text"><ArrowLeft size={24} /></button>
                <h1 className="text-2xl font-serif text-ifa-gold">Oráculos Sagrados</h1>
                <div className="w-6"></div>
            </div>

            <div className="grid gap-6 w-full max-w-md">
                <button 
                    onClick={() => setActiveOracle('obi')}
                    className="bg-ifa-base border border-ifa-border p-6 rounded-xl flex items-center gap-4 hover:border-ifa-gold transition-all group shadow-lg"
                >
                    <div className="bg-[#D4AF37]/20 text-[#D4AF37] p-4 rounded-full group-hover:bg-[#D4AF37] group-hover:text-black transition-colors">
                        <CircleDot size={32} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-xl text-ifa-text">Obi Abata</h3>
                        <p className="text-xs text-ifa-neutral mt-1">Comunicação direta (4 gomos). Perguntas do dia a dia.</p>
                    </div>
                </button>

                <button 
                    onClick={() => setActiveOracle('ibo')}
                    className="bg-ifa-base border border-ifa-border p-6 rounded-xl flex items-center gap-4 hover:border-ifa-gold transition-all group shadow-lg"
                >
                    <div className="bg-blue-900/30 text-blue-400 p-4 rounded-full group-hover:bg-blue-500 group-hover:text-white transition-colors">
                        <Hand size={32} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-xl text-ifa-text">Ibo (Sim/Não)</h3>
                        <p className="text-xs text-ifa-neutral mt-1">Tira-teima rápido durante a consulta (Mão Esquerda/Direita).</p>
                    </div>
                </button>

                <button 
                    onClick={() => setActiveOracle('ikin')}
                    className="bg-ifa-base border border-ifa-border p-6 rounded-xl flex items-center gap-4 hover:border-ifa-gold transition-all group shadow-lg"
                >
                    <div className="bg-[#5D4037]/30 text-[#8D6E63] p-4 rounded-full group-hover:bg-[#5D4037] group-hover:text-white transition-colors">
                        <GripHorizontal size={32} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-xl text-ifa-text">Ikin Ifá</h3>
                        <p className="text-xs text-ifa-neutral mt-1">Os 16 Cocos Sagrados. O método mais antigo e solene.</p>
                    </div>
                </button>

                <button
                    onClick={() => { setMarks(EMPTY_OPELE()); setActiveOracle('opele'); }}
                    className="bg-ifa-base border border-ifa-border p-6 rounded-xl flex items-center gap-4 hover:border-ifa-gold transition-all group shadow-lg"
                >
                    <div className="bg-amber-900/30 text-amber-300 p-4 rounded-full group-hover:bg-amber-600 group-hover:text-white transition-colors">
                        <GripHorizontal size={32} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-xl text-ifa-text">Opele Ifá</h3>
                        <p className="text-xs text-ifa-neutral mt-1">Jogue ou marque manualmente os oito sinais.</p>
                    </div>
                </button>

                <button
                    onClick={() => { setMarks(EMPTY_OPELE()); setActiveOracle('opon'); }}
                    className="bg-ifa-base border border-ifa-border p-6 rounded-xl flex items-center gap-4 hover:border-ifa-gold transition-all group shadow-lg"
                >
                    <div className="bg-stone-700/50 text-ifa-gold p-4 rounded-full group-hover:bg-stone-600 transition-colors">
                        <CircleDot size={32} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-xl text-ifa-text">Opon Ifá</h3>
                        <p className="text-xs text-ifa-neutral mt-1">Abra o jogo ritualístico em um tabuleiro vazio.</p>
                    </div>
                </button>

                <button
                    onClick={() => setActiveOracle('mandala')}
                    className="bg-ifa-base border border-ifa-border p-6 rounded-xl flex items-center gap-4 hover:border-ifa-gold transition-all group shadow-lg"
                >
                    <div className="bg-purple-900/30 text-purple-300 p-4 rounded-full group-hover:bg-purple-700 group-hover:text-white transition-colors">
                        <Hexagon size={32} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-xl text-ifa-text">Mandala Odu</h3>
                        <p className="text-xs text-ifa-neutral mt-1">Selecione o Odu para visualizar sua mandala.</p>
                    </div>
                </button>

                <button 
                    onClick={() => setActiveOracle('ita')}
                    className="bg-ifa-base border border-ifa-border p-6 rounded-xl flex items-center gap-4 hover:border-ifa-gold transition-all group shadow-lg"
                >
                    <div className="bg-green-900/30 text-green-400 p-4 rounded-full group-hover:bg-green-500 group-hover:text-white transition-colors">
                        <CheckSquare size={32} />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-xl text-ifa-text">Confirmação de Ebó (Ita)</h3>
                        <p className="text-xs text-ifa-neutral mt-1">Assistente para verificar se a oferenda foi aceita.</p>
                    </div>
                </button>
            </div>
        </div>
    );
};

export default OracleHub;
