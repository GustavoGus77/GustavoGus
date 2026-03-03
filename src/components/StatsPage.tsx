import React, { useState, useEffect } from 'react';
import { Coin } from '../types';
import { ArrowLeft, BarChart2, TrendingUp, Globe, Calendar, Weight, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { analyzeCollection, CollectionAnalysisResult } from '../services/geminiService';

interface StatsPageProps {
  coins: Coin[];
  onBack: () => void;
  onCoinClick: (id: string) => void;
}

export default function StatsPage({ coins, onBack, onCoinClick }: StatsPageProps) {
  const [analysis, setAnalysis] = useState<CollectionAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (coins.length > 0) {
      handleAnalyze();
    }
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeCollection(coins);
      setAnalysis(result);
    } catch (err: any) {
      setError(err.message || 'Falha ao analisar a coleção.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const parseCurrency = (val: string) => {
    if (!val) return 0;
    const clean = val.replace(/[^\d,.-]/g, '');
    const lastComma = clean.lastIndexOf(',');
    const lastDot = clean.lastIndexOf('.');
    let normalized = clean;
    if (lastComma > lastDot) {
      normalized = clean.replace(/\./g, '').replace(',', '.');
    } else if (lastDot > lastComma) {
      normalized = clean.replace(/,/g, '');
    } else if (lastComma !== -1) {
      normalized = clean.replace(',', '.');
    }
    const num = parseFloat(normalized);
    return isNaN(num) ? 0 : num;
  };

  const totalBRL = coins.reduce((acc, coin) => acc + parseCurrency(coin.marketValueBRL), 0);
  const totalUSD = coins.reduce((acc, coin) => acc + parseCurrency(coin.marketValueUSD), 0);

  const materials = coins.reduce((acc, coin) => {
    const mat = coin.material || 'Desconhecido';
    acc[mat] = (acc[mat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const topMaterial = Object.entries(materials).sort((a, b) => b[1] - a[1])[0];

  const countries = new Set(coins.map(c => c.country).filter(Boolean)).size;

  const getOldestCoins = () => {
    const sorted = [...coins].filter(c => c.year && !isNaN(parseInt(c.year))).sort((a, b) => parseInt(a.year) - parseInt(b.year));
    if (sorted.length === 0) return null;
    const oldestYear = parseInt(sorted[0].year);
    const thresholdYear = oldestYear + 50; // Consider coins within 50 years of the oldest as "oldest"
    const oldCoins = sorted.filter(c => parseInt(c.year) <= thresholdYear);
    return { year: thresholdYear, count: oldCoins.length };
  };
  const oldestStats = getOldestCoins();

  // Rough estimation of weight (average 7g per coin)
  const estimatedWeightGrams = coins.length * 7;
  const estimatedWeightStr = estimatedWeightGrams > 1000 
    ? `${(estimatedWeightGrams / 1000).toFixed(2)} kg` 
    : `${estimatedWeightGrams} g`;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center space-x-4 mb-8">
        <button onClick={onBack} className="text-zinc-500 hover:text-white transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Curiosidades da Coleção</h2>
          <p className="text-zinc-400 mt-1">Estatísticas e insights sobre suas moedas.</p>
        </div>
      </div>

      {coins.length === 0 ? (
        <div className="bg-[var(--color-charcoal-800)] rounded-2xl p-8 text-center border border-white/10">
          <p className="text-zinc-400">Sua coleção está vazia. Adicione moedas para ver as estatísticas.</p>
        </div>
      ) : (
        <>
          {/* Basic Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-[var(--color-charcoal-800)] p-6 rounded-2xl border border-white/10 flex items-start space-x-4">
              <div className="bg-blue-500/20 p-3 rounded-xl text-blue-400">
                <BarChart2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-zinc-400 font-medium">Total de Moedas</p>
                <p className="text-3xl font-bold text-white mt-1">{coins.length}</p>
              </div>
            </div>

            <div className="bg-[var(--color-charcoal-800)] p-6 rounded-2xl border border-white/10 flex items-start space-x-4">
              <div className="bg-emerald-500/20 p-3 rounded-xl text-emerald-400">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-zinc-400 font-medium">Valor Estimado</p>
                <p className="text-xl font-bold text-white mt-1">R$ {totalBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                <p className="text-sm text-zinc-500">US$ {totalUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>

            <div className="bg-[var(--color-charcoal-800)] p-6 rounded-2xl border border-white/10 flex items-start space-x-4">
              <div className="bg-purple-500/20 p-3 rounded-xl text-purple-400">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-zinc-400 font-medium">Diversidade Global</p>
                <p className="text-xl font-bold text-white mt-1">{countries} Países</p>
              </div>
            </div>

            {topMaterial && (
              <div className="bg-[var(--color-charcoal-800)] p-6 rounded-2xl border border-white/10 flex items-start space-x-4">
                <div className="bg-amber-500/20 p-3 rounded-xl text-amber-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-zinc-400 font-medium">Material Principal</p>
                  <p className="text-lg font-bold text-white mt-1">{topMaterial[0]}</p>
                  <p className="text-sm text-zinc-500">{topMaterial[1]} moedas</p>
                </div>
              </div>
            )}

            {oldestStats && (
              <div className="bg-[var(--color-charcoal-800)] p-6 rounded-2xl border border-white/10 flex items-start space-x-4">
                <div className="bg-rose-500/20 p-3 rounded-xl text-rose-400">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-zinc-400 font-medium">Antiguidade</p>
                  <p className="text-sm text-white mt-1">A maioria de suas moedas antigas são de até o ano de <span className="font-bold">{oldestStats.year}</span> ({oldestStats.count} moedas).</p>
                </div>
              </div>
            )}

            <div className="bg-[var(--color-charcoal-800)] p-6 rounded-2xl border border-white/10 flex items-start space-x-4">
              <div className="bg-stone-500/20 p-3 rounded-xl text-stone-400">
                <Weight className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-zinc-400 font-medium">Peso Estimado</p>
                <p className="text-xl font-bold text-white mt-1">{estimatedWeightStr}</p>
                <p className="text-xs text-zinc-500 mt-1">Baseado em uma média de 7g por moeda.</p>
              </div>
            </div>
          </div>

          {/* AI Analysis Section */}
          <div className="mt-12 space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-white flex items-center">
                <Sparkles className="w-6 h-6 text-[var(--color-gold)] mr-3" />
                Análise Inteligente da Coleção
              </h3>
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="flex items-center space-x-2 bg-[var(--color-charcoal-800)] hover:bg-[var(--color-charcoal-700)] text-zinc-300 px-4 py-2 rounded-xl font-medium transition-colors border border-white/10 disabled:opacity-50"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{analysis ? 'Reanalisar' : 'Analisar'}</span>
              </button>
            </div>

            {error && (
              <div className="p-4 bg-red-900/30 text-red-400 rounded-xl text-sm border border-red-900/50 flex items-start">
                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            {isAnalyzing && !analysis && (
              <div className="bg-[var(--color-charcoal-800)] rounded-2xl p-12 text-center border border-white/10 flex flex-col items-center">
                <Loader2 className="w-10 h-10 text-[var(--color-gold)] animate-spin mb-4" />
                <p className="text-white font-medium text-lg">Analisando sua coleção...</p>
                <p className="text-zinc-400 text-sm mt-2">Identificando séries e sugerindo otimizações.</p>
              </div>
            )}

            {analysis && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Series */}
                <div className="space-y-4">
                  <h4 className="text-xl font-semibold text-white border-b border-white/10 pb-2">Possíveis Séries</h4>
                  {analysis.series.length > 0 ? (
                    <div className="space-y-4">
                      {analysis.series.map((series, idx) => (
                        <div key={idx} className="bg-[var(--color-charcoal-800)] p-5 rounded-xl border border-white/10">
                          <div className="flex items-start justify-between mb-2">
                            <h5 className="font-bold text-white">{series.name}</h5>
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${series.isComplete ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                              {series.isComplete ? 'Completa' : 'Incompleta'}
                            </span>
                          </div>
                          <p className="text-sm text-zinc-400 mb-4">{series.description}</p>
                          
                          {series.coinsInCollection.length > 0 && (
                            <div className="mb-3">
                              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Na sua coleção:</span>
                              <ul className="mt-1 space-y-1">
                                {series.coinsInCollection.map((c, i) => (
                                  <li key={i} className="text-sm text-zinc-300 flex items-center before:content-['•'] before:mr-2 before:text-[var(--color-gold)]">{c}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {!series.isComplete && series.missingCoins.length > 0 && (
                            <div>
                              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Faltam:</span>
                              <ul className="mt-1 space-y-1">
                                {series.missingCoins.map((c, i) => (
                                  <li key={i} className="text-sm text-zinc-400 flex items-center before:content-['•'] before:mr-2 before:text-red-400/50">{c}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-zinc-500 text-sm italic">Nenhuma série identificada na coleção atual.</p>
                  )}
                </div>

                {/* For Sale */}
                <div className="space-y-4">
                  <h4 className="text-xl font-semibold text-white border-b border-white/10 pb-2">Boas para Venda</h4>
                  {analysis.forSale.length > 0 ? (
                    <div className="space-y-4">
                      {analysis.forSale.map((item, idx) => {
                        const coin = coins.find(c => c.id === item.coinId);
                        if (!coin) return null;
                        return (
                          <div key={idx} className="bg-[var(--color-charcoal-800)] p-5 rounded-xl border border-white/10 flex items-start space-x-4 cursor-pointer hover:border-white/30 transition-colors" onClick={() => onCoinClick(coin.id)}>
                            <div className="w-12 h-12 bg-black/20 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                              {coin.obverseImageUrl || coin.reverseImageUrl ? (
                                <img src={coin.obverseImageUrl || coin.reverseImageUrl || ''} alt={coin.name} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-zinc-600 text-xs">Sem foto</span>
                              )}
                            </div>
                            <div>
                              <h5 className="font-bold text-white text-sm">{coin.name}</h5>
                              <p className="text-xs text-zinc-500 mt-1">{coin.year} • {coin.country}</p>
                              <div className="mt-2 p-2 bg-black/20 rounded text-sm text-zinc-300 border-l-2 border-[var(--color-gold)]">
                                {item.reason}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-zinc-500 text-sm italic">Nenhuma sugestão de venda no momento.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
