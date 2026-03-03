import React, { useState, useRef } from 'react';
import { Upload, Loader2, X, Sparkles, ArrowLeft, Globe, Plus } from 'lucide-react';
import { analyzeCoinImages } from '../services/geminiService';
import { Coin } from '../types';

interface CoinIdentificationProps {
  onAddIdentifiedCoin: (data: Partial<Coin>) => void;
  onCancel: () => void;
}

export default function CoinIdentification({ onAddIdentifiedCoin, onCancel }: CoinIdentificationProps) {
  const [obverseImageUrl, setObverseImageUrl] = useState<string | null>(null);
  const [reverseImageUrl, setReverseImageUrl] = useState<string | null>(null);
  const [detailImageUrls, setDetailImageUrls] = useState<string[]>([]);
  
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [identifiedData, setIdentifiedData] = useState<Partial<Coin> | null>(null);

  const obverseInputRef = useRef<HTMLInputElement>(null);
  const reverseInputRef = useRef<HTMLInputElement>(null);
  const detailInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'obverse' | 'reverse' | 'detail') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Por favor, envie um arquivo de imagem válido.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (type === 'obverse') setObverseImageUrl(base64String);
      else if (type === 'reverse') setReverseImageUrl(base64String);
      else if (type === 'detail') setDetailImageUrls(prev => [...prev, base64String]);
    };
    reader.readAsDataURL(file);
  };

  const removeDetailImage = (index: number) => {
    setDetailImageUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleIdentify = async () => {
    if (!obverseImageUrl || !reverseImageUrl) {
      setError('Por favor, adicione as fotos do anverso e do reverso para análise.');
      return;
    }

    setIsIdentifying(true);
    setError(null);

    try {
      const imagesToAnalyze = [];
      if (obverseImageUrl) {
        imagesToAnalyze.push({
          base64: obverseImageUrl.split(',')[1],
          mimeType: obverseImageUrl.split(';')[0].split(':')[1],
        });
      }
      if (reverseImageUrl) {
        imagesToAnalyze.push({
          base64: reverseImageUrl.split(',')[1],
          mimeType: reverseImageUrl.split(';')[0].split(':')[1],
        });
      }
      for (const url of detailImageUrls) {
        imagesToAnalyze.push({
          base64: url.split(',')[1],
          mimeType: url.split(';')[0].split(':')[1],
        });
      }

      const analysis = await analyzeCoinImages(imagesToAnalyze);
      
      setIdentifiedData({
        ...analysis,
        obverseImageUrl,
        reverseImageUrl,
        detailImageUrls,
      });
    } catch (err: any) {
      setError(err.message || 'Falha ao identificar a moeda.');
    } finally {
      setIsIdentifying(false);
    }
  };

  const handleAddToCollection = () => {
    if (identifiedData) {
      onAddIdentifiedCoin(identifiedData);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-[var(--color-charcoal-800)] rounded-3xl shadow-xl border border-white/10 overflow-hidden">
      <div className="p-6 border-b border-white/10 bg-black/20 flex items-center space-x-4">
        <button onClick={onCancel} className="text-zinc-500 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Identificar Moeda
          </h2>
          <p className="text-zinc-400 mt-1 text-sm">
            Envie fotos do anverso e reverso para que nossa IA identifique a moeda e extraia suas informações.
          </p>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {error && (
          <div className="p-4 bg-red-900/30 text-red-400 rounded-xl text-sm border border-red-900/50">
            {error}
          </div>
        )}

        {!identifiedData ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Anverso */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-300">Anverso (Frente) *</label>
                <div className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-colors h-48 flex items-center justify-center ${obverseImageUrl ? 'border-white/20 bg-black/20' : 'border-white/10 hover:border-white/30 bg-black/10'}`}>
                  {obverseImageUrl ? (
                    <div className="relative h-full w-full flex items-center justify-center">
                      <img src={obverseImageUrl} alt="Anverso" className="max-h-full rounded-lg shadow-sm object-contain" />
                      <button type="button" onClick={() => setObverseImageUrl(null)} className="absolute -top-2 -right-2 bg-[var(--color-charcoal-700)] text-zinc-400 hover:text-red-400 rounded-full p-1 shadow-md border border-white/10">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="cursor-pointer flex flex-col items-center justify-center space-y-2 w-full h-full" onClick={() => obverseInputRef.current?.click()}>
                      <Upload className="w-6 h-6 text-zinc-500" />
                      <span className="text-sm text-zinc-400">Adicionar Anverso</span>
                    </div>
                  )}
                  <input type="file" ref={obverseInputRef} onChange={(e) => handleImageUpload(e, 'obverse')} accept="image/*" className="hidden" />
                </div>
              </div>

              {/* Reverso */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-300">Reverso (Verso) *</label>
                <div className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-colors h-48 flex items-center justify-center ${reverseImageUrl ? 'border-white/20 bg-black/20' : 'border-white/10 hover:border-white/30 bg-black/10'}`}>
                  {reverseImageUrl ? (
                    <div className="relative h-full w-full flex items-center justify-center">
                      <img src={reverseImageUrl} alt="Reverso" className="max-h-full rounded-lg shadow-sm object-contain" />
                      <button type="button" onClick={() => setReverseImageUrl(null)} className="absolute -top-2 -right-2 bg-[var(--color-charcoal-700)] text-zinc-400 hover:text-red-400 rounded-full p-1 shadow-md border border-white/10">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="cursor-pointer flex flex-col items-center justify-center space-y-2 w-full h-full" onClick={() => reverseInputRef.current?.click()}>
                      <Upload className="w-6 h-6 text-zinc-500" />
                      <span className="text-sm text-zinc-400">Adicionar Reverso</span>
                    </div>
                  )}
                  <input type="file" ref={reverseInputRef} onChange={(e) => handleImageUpload(e, 'reverse')} accept="image/*" className="hidden" />
                </div>
              </div>
            </div>

            {/* Detalhes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-zinc-300">Detalhes e Curiosidades (Opcional, até 3 fotos)</label>
                <span className="text-xs text-zinc-500">{detailImageUrls.length}/3</span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2">
                {detailImageUrls.map((url, idx) => (
                  <div key={idx} className="relative flex-shrink-0 w-32 h-32 border border-white/10 rounded-xl bg-black/20 flex items-center justify-center p-2">
                    <img src={url} alt={`Detalhe ${idx + 1}`} className="max-h-full rounded-lg shadow-sm object-contain" />
                    <button type="button" onClick={() => removeDetailImage(idx)} className="absolute -top-2 -right-2 bg-[var(--color-charcoal-700)] text-zinc-400 hover:text-red-400 rounded-full p-1 shadow-md border border-white/10">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {detailImageUrls.length < 3 && (
                  <div 
                    className="flex-shrink-0 w-32 h-32 border-2 border-dashed border-white/10 hover:border-white/30 rounded-xl bg-black/10 flex flex-col items-center justify-center cursor-pointer transition-colors"
                    onClick={() => detailInputRef.current?.click()}
                  >
                    <Plus className="w-6 h-6 text-zinc-500 mb-1" />
                    <span className="text-xs text-zinc-400">Adicionar</span>
                  </div>
                )}
                <input type="file" ref={detailInputRef} onChange={(e) => handleImageUpload(e, 'detail')} accept="image/*" className="hidden" />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={handleIdentify}
                disabled={isIdentifying || !obverseImageUrl || !reverseImageUrl}
                className="flex items-center space-x-2 bg-[var(--color-gold)] hover:bg-[var(--color-gold-hover)] text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isIdentifying ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analisando...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Identificar Moeda</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-black/20 p-6 rounded-2xl border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4">{identifiedData.name}</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="block text-zinc-500">País</span>
                  <span className="text-white font-medium">{identifiedData.country || 'N/D'}</span>
                </div>
                <div>
                  <span className="block text-zinc-500">Ano</span>
                  <span className="text-white font-medium">{identifiedData.year || 'N/D'}</span>
                </div>
                <div>
                  <span className="block text-zinc-500">Material</span>
                  <span className="text-white font-medium">{identifiedData.material || 'N/D'}</span>
                </div>
                <div>
                  <span className="block text-zinc-500">Valor de Face</span>
                  <span className="text-white font-medium">{identifiedData.faceValue || 'N/D'}</span>
                </div>
                <div>
                  <span className="block text-zinc-500">Valor Mercado (BRL)</span>
                  <span className="text-[var(--color-crimson)] font-bold">{identifiedData.marketValueBRL || 'N/D'}</span>
                </div>
                <div>
                  <span className="block text-zinc-500">Condição</span>
                  <span className="text-white font-medium">{identifiedData.condition || 'N/D'}</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="block text-zinc-500">Descrição</span>
                <p className="text-zinc-300 mt-1">{identifiedData.description || 'N/D'}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-4 border-t border-white/10">
              <button
                onClick={handleIdentify}
                disabled={isIdentifying}
                className="w-full sm:w-auto px-6 py-3 bg-transparent hover:bg-white/5 text-[var(--color-gold)] rounded-xl font-medium transition-colors border border-[var(--color-gold)] flex items-center justify-center space-x-2"
              >
                {isIdentifying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Tem algo errado</span>
              </button>
              <button
                onClick={handleAddToCollection}
                className="w-full sm:w-auto px-6 py-3 bg-[var(--color-gold)] hover:bg-[var(--color-gold-hover)] text-white rounded-xl font-medium transition-colors shadow-sm"
              >
                Adicionar à minha coleção
              </button>
            </div>
          </div>
        )}

        {isIdentifying && !identifiedData && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-50">
            <div className="bg-[var(--color-charcoal-800)] p-8 rounded-2xl shadow-2xl border border-white/10 flex flex-col items-center max-w-sm w-full mx-4">
              <Globe className="w-10 h-10 text-[var(--color-gold)] animate-pulse mb-4" />
              <p className="text-white font-bold text-lg text-center">Analisando e Identificando...</p>
              <p className="text-zinc-400 text-sm mt-2 text-center">Aguarde enquanto nossa IA extrai todos os detalhes da sua moeda.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
