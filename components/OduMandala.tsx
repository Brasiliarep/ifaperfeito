import React, { useEffect, useRef, useState } from 'react';
import { OduInfo } from '../types';
import { ArrowLeft, Download, Sparkles, Hexagon, Search, ChevronDown } from 'lucide-react';
import { NAME_TO_VALUE, SIGN_NAMES } from '../utils/oduLogic';
import { getAllOdu } from '../data/oduLibrary';

interface Props {
    odu: OduInfo;
    onBack: () => void;
}

const OduMandala: React.FC<Props> = ({ odu, onBack }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [oduList, setOduList] = useState<{name: string}[]>([]);
    const [selectedOdu, setSelectedOdu] = useState(odu.name);
    const [showDropdown, setShowDropdown] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const allOdu = getAllOdu();
        setOduList(allOdu);
        setSelectedOdu(odu.name);
    }, [odu]);

    // Obtém os 8 bits do Odu (0=Fechado/II, 1=Aberto/I)
    const getOduBits = (name: string): number[] => {
        let rootR = name;
        let rootL = name;

        if (name === 'Ejiogbe') { rootR = 'Ogbe'; rootL = 'Ogbe'; }
        else if (name.includes(' Meji')) {
            const n = name.split(' ')[0]; rootR = n; rootL = n;
        } else {
            const parts = name.split(' ');
            rootR = parts[0] || 'Ogbe';
            rootL = parts[1] || 'Ogbe';
        }

        const valR = NAME_TO_VALUE[rootR] !== undefined ? NAME_TO_VALUE[rootR] : 15;
        const valL = NAME_TO_VALUE[rootL] !== undefined ? NAME_TO_VALUE[rootL] : 15;

        const toBits = (val: number) => {
            const bits = [];
            for(let i=3; i>=0; i--) bits.push((val >> i) & 1);
            return bits;
        };

        return [...toBits(valR), ...toBits(valL)];
    };

    const currentBits = getOduBits(selectedOdu);

    const drawMandala = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const bits = currentBits;

        // 1. Limpar
        ctx.clearRect(0,0,w,h);

        // 2. Fundo Místico
        const gradient = ctx.createRadialGradient(cx, cy, 20, cx, cy, w/2);
        gradient.addColorStop(0, '#2E150F');
        gradient.addColorStop(1, '#0f0c08');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // 3. Grid de Geometria Sagrada
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.1)';
        ctx.lineWidth = 1;

        // Desenhar Círculo Base
        ctx.beginPath();
        ctx.arc(cx, cy, w/2 - 40, 0, Math.PI * 2);
        ctx.stroke();

        // 4. Mapear os 8 Bits em coordenadas polares
        const radius = w/2 - 60;
        const points: {x: number, y: number, active: boolean}[] = [];

        for (let i = 0; i < 8; i++) {
            const angle = (i * (360/8)) * (Math.PI / 180) - (Math.PI / 2);
            points.push({
                x: cx + radius * Math.cos(angle),
                y: cy + radius * Math.sin(angle),
                active: bits[i] === 1
            });
        }

        // 5. Conectar Pontos Ativos
        ctx.beginPath();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#D4AF37';

        for(let i=0; i<points.length; i++) {
            if(points[i].active) {
                for(let j=i+1; j<points.length; j++) {
                    if(points[j].active) {
                        ctx.moveTo(points[i].x, points[i].y);
                        ctx.lineTo(points[j].x, points[j].y);
                    }
                }
            }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // 6. Desenhar os Nós
        points.forEach((p, i) => {
            if (p.active) {
                ctx.fillStyle = '#FFF';
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#FFF';
                ctx.beginPath();
                ctx.arc(p.x, p.y, 6, 0, Math.PI*2);
                ctx.fill();
            } else {
                ctx.fillStyle = '#3E2723';
                ctx.strokeStyle = '#5D4037';
                ctx.lineWidth = 2;
                ctx.shadowBlur = 0;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 4, 0, Math.PI*2);
                ctx.fill();
                ctx.stroke();
            }
        });

        // 7. Símbolo Central
        const drawBinaryCenter = () => {
            const barW = 6;
            const barH = 20;
            const gap = 25;
            const startY = cy - 50;
            const offsetX = 20;

            // Direita
            for(let i=0; i<4; i++) {
                const mark = bits[i] === 1 ? 'I' : 'II';
                const y = startY + (i * gap);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                if (mark === 'I') ctx.fillRect(cx + offsetX, y, barW, barH);
                else { ctx.fillRect(cx + offsetX - 4, y, barW, barH); ctx.fillRect(cx + offsetX + 4, y, barW, barH); }
            }
            // Esquerda
            for(let i=0; i<4; i++) {
                const mark = bits[i+4] === 1 ? 'I' : 'II';
                const y = startY + (i * gap);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                if (mark === 'I') ctx.fillRect(cx - offsetX - barW, y, barW, barH);
                else { ctx.fillRect(cx - offsetX - barW - 4, y, barW, barH); ctx.fillRect(cx - offsetX - barW + 4, y, barW, barH); }
            }
        };
        drawBinaryCenter();
    };

    useEffect(() => {
        drawMandala();
    }, [selectedOdu]);

    const downloadMandala = () => {
        const canvas = canvasRef.current;
        if(canvas) {
            const url = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `Mandala_${selectedOdu}.png`;
            link.href = url;
            link.click();
        }
    };

    const handleOduChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedOdu(e.target.value);
        setSearchTerm('');
    };

    const filteredOdu = oduList.filter(o =>
        o.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-ifa-surface text-ifa-text p-4 flex flex-col items-center">
            <div className="w-full max-w-md flex items-center justify-between mb-4 px-4">
                <button
                    onClick={onBack}
                    aria-label="Voltar"
                    className="p-2 rounded-full hover:bg-ifa-gold/10 text-ifa-gold"
                >
                    <ArrowLeft size={20} />
                </button>
                <h1 className="text-lg font-serif text-ifa-gold flex items-center gap-2">
                    <Hexagon size={20}/> Mandala Sagrada
                </h1>
                <button
                    onClick={downloadMandala}
                    className="p-2 rounded-full hover:bg-ifa-gold/10 text-ifa-gold"
                    aria-label="Baixar imagem da mandala"
                    title="Baixar imagem"
                >
                    <Download size={20} />
                </button>
            </div>

            {/* Seletor de Odu */}
            <div className="w-full max-w-md mb-6 px-4">
                <div className="relative">
                    <select
                        value={selectedOdu}
                        onChange={handleOduChange}
                        className="w-full bg-ifa-base-dark border border-ifa-border text-ifa-text rounded-lg p-3 pr-10 appearance-none font-serif text-base"
                    >
                        {filteredOdu.map(o => (
                            <option key={o.name} value={o.name} className="bg-ifa-base-dark">
                                {o.name}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-ifa-neutral pointer-events-none" size={20} />
                </div>
            </div>

            <div className="relative mb-8">
                <canvas
                    ref={canvasRef}
                    width={300}
                    height={300}
                    className="rounded-full border-4 border-ifa-gold/30 shadow-[0_0_40px_rgba(212,175,55,0.2)] bg-gradient-to-br from-[#1a1a1a] to-[#0f0c08]"
                />
            </div>

            <div className="text-center max-w-sm px-4">
                <h2 className="text-2xl font-serif text-ifa-gold font-bold mb-2 uppercase tracking-widest">
                    {selectedOdu}
                </h2>
                <p className="text-ifa-neutral text-xs italic leading-relaxed">
                    Esta é a assinatura geométrica vibracional do Odu.
                    Os pontos de luz (I) se conectam para formar o caminho da energia.
                    Medite sobre esta forma para absorver o Axé.
                </p>
            </div>
        </div>
    );
};

export default OduMandala;