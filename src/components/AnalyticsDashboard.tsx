
import React, { useMemo } from 'react';
import { getHistory } from '../services/storageService';
import { ArrowLeft, BarChart3 } from 'lucide-react';

const AnalyticsDashboard = ({ onBack }: { onBack: () => void }) => {
    const history = getHistory();

    const stats = useMemo(() => {
        const total = history.length;
        if (total === 0) return null;

        let ireCount = 0;
        let osogboCount = 0;
        const oduCounts: Record<string, number> = {};
        const clientFrequency: Record<string, number> = {};

        history.forEach(r => {
            if (r.interpretation.ireOrOsogbo === 'Irê') ireCount++;
            else osogboCount++;

            oduCounts[r.odu.name] = (oduCounts[r.odu.name] || 0) + 1;
            clientFrequency[r.client.fullName] = (clientFrequency[r.client.fullName] || 0) + 1;
        });

        // Sort Odus
        const sortedOdus = Object.entries(oduCounts).sort((a,b) => b[1] - a[1]).slice(0, 3);
        const topClient = Object.entries(clientFrequency).sort((a,b) => b[1] - a[1])[0];

        return {
            total,
            irePercentage: Math.round((ireCount / total) * 100),
            osogboPercentage: Math.round((osogboCount / total) * 100),
            topOdus: sortedOdus,
            topClient
        };
    }, [history]);

    return (
        <div className="min-h-screen bg-ifa-base-dark text-ifa-text p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={onBack} className="text-ifa-neutral hover:text-ifa-text">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-2xl font-serif text-ifa-gold flex items-center gap-2">
                        <BarChart3 size={24} /> Painel do Templo
                    </h1>
                </div>

                {!stats ? (
                    <div className="text-center py-12 bg-ifa-base border border-ifa-border rounded-xl">
                        <p className="text-ifa-neutral">Ainda não há dados suficientes para análise local.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Energy Balance */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-ifa-base p-6 rounded-xl border border-ifa-border shadow-lg">
                                <h3 className="text-ifa-neutral text-xs font-bold uppercase mb-2">Distribuição no histórico local</h3>
                                <div className="flex items-end gap-2 mb-2">
                                    <div className="h-4 bg-gray-700 w-full rounded-full overflow-hidden flex">
                                        <div style={{ width: `${stats.irePercentage}%` }} className="bg-green-600 h-full"></div>
                                        <div style={{ width: `${stats.osogboPercentage}%` }} className="bg-red-600 h-full"></div>
                                    </div>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-green-400 font-bold">{stats.irePercentage}% Irê</span>
                                    <span className="text-red-400 font-bold">{stats.osogboPercentage}% Osogbo</span>
                                </div>
                                <p className="text-xs text-ifa-neutral mt-4">
                                    Percentuais calculados a partir de {stats.total} consultas salvas neste dispositivo; não representam dados globais.
                                </p>
                            </div>

                            <div className="bg-ifa-base p-6 rounded-xl border border-ifa-border shadow-lg">
                                <h3 className="text-ifa-neutral text-xs font-bold uppercase mb-4">Odu Regente (Mais Frequente)</h3>
                                {stats.topOdus.map(([name, count], idx) => (
                                    <div key={name} className="flex justify-between items-center mb-2 border-b border-ifa-border/30 pb-1">
                                        <span className={`font-serif font-bold ${idx === 0 ? 'text-ifa-gold text-lg' : 'text-ifa-text'}`}>
                                            {idx + 1}. {name}
                                        </span>
                                        <span className="bg-ifa-base-dark px-2 py-1 rounded text-xs">{count} vezes</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Retention */}
                        <div className="bg-ifa-base p-6 rounded-xl border border-ifa-border shadow-lg flex items-center justify-between">
                            <div>
                                <h3 className="text-ifa-neutral text-xs font-bold uppercase mb-1">Volume de Atendimentos</h3>
                                <p className="text-3xl font-bold text-ifa-text">{stats.total}</p>
                            </div>
                            {stats.topClient && (
                                <div className="text-right">
                                    <h3 className="text-ifa-neutral text-xs font-bold uppercase mb-1">Consulente Mais Frequente</h3>
                                    <p className="text-xl font-bold text-ifa-gold">{stats.topClient[0]}</p>
                                    <p className="text-xs text-ifa-neutral">{stats.topClient[1]} consultas</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
