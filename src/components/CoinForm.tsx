import React, { useState, useRef } from 'react';
import { Upload, Loader2, Image as ImageIcon, X, Globe, Sparkles, Plus, Info } from 'lucide-react';
import { Coin } from '../types';
import { analyzeCoinImages, updateCoinInformation } from '../services/geminiService';

interface CoinFormProps {
  initialData?: Coin;
  collection?: Coin[];
  onSave: (coin: Omit<Coin, 'id' | 'createdAt' | 'catalogNumber'>) => void;
  onCancel: () => void;
}

export default function CoinForm({ initialData, collection = [], onSave, onCancel }: CoinFormProps) {
  const [formData, setFormData] = useState({
    typeCode: initialData?.typeCode || '',
    amigoCatalogNumber: initialData?.amigoCatalogNumber || '',
    name: initialData?.name || '',
    country: initialData?.country || '',
    year: initialData?.year || '',
    material: initialData?.material || '',
    size: initialData?.size || '',
    weight: initialData?.weight || '',
    faceValue: initialData?.faceValue || '',
    marketValueBRL: initialData?.marketValueBRL || '',
    marketValueUSD: initialData?.marketValueUSD || '',
    condition: initialData?.condition || '',
    uniqueMarks: initialData?.uniqueMarks || '',
    description: initialData?.description || '',
    rarity: initialData?.rarity || '',
    variations: initialData?.variations || '',
    reverseInverted: initialData?.reverseInverted || false,
    reverseHorizontal: initialData?.reverseHorizontal || false,
  });
  
  const [obverseImageUrl, setObverseImageUrl] = useState<string | null>(initialData?.obverseImageUrl || null);
  const [reverseImageUrl, setReverseImageUrl] = useState<string | null>(initialData?.reverseImageUrl || null);
  const [detailImageUrls, setDetailImageUrls] = useState<string[]>(initialData?.detailImageUrls || []);
  
  const [sources, setSources] = useState<Array<{title: string, uri: string}>>(initialData?.sources || []);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [probableDuplicateId, setProbableDuplicateId] = useState<string | null>(null);
  
  const obverseInputRef = useRef<HTMLInputElement>(null);
  const reverseInputRef = useRef<HTMLInputElement>(null);
  const detailInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'obverse' | 'reverse' | 'detail'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Por favor, envie um arquivo de imagem válido.');
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (type === 'obverse') setObverseImageUrl(base64String);
      else if (type === 'reverse') setReverseImageUrl(base64String);
      else if (type === 'detail') {
        if (detailImageUrls.length < 3) {
          setDetailImageUrls(prev => [...prev, base64String]);
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeDetailImage = (index: number) => {
    setDetailImageUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    const imagesToAnalyze: Array<{base64: string, mimeType: string}> = [];
    
    const extractBase64 = (dataUrl: string) => {
      if (!dataUrl.includes(',')) {
        return { base64: '', mimeType: 'image/jpeg' };
      }
      const [prefix, base64] = dataUrl.split(',');
      const mimeType = prefix.match(/:(.*?);/)?.[1] || 'image/jpeg';
      return { base64: base64 || '', mimeType };
    };

    if (obverseImageUrl) imagesToAnalyze.push(extractBase64(obverseImageUrl));
    if (reverseImageUrl) imagesToAnalyze.push(extractBase64(reverseImageUrl));
    detailImageUrls.forEach(url => imagesToAnalyze.push(extractBase64(url)));

    if (imagesToAnalyze.length === 0) {
      setError('Adicione pelo menos uma imagem (Anverso ou Reverso) para analisar.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setProbableDuplicateId(null);
    try {
      const analysis = await analyzeCoinImages(imagesToAnalyze, collection);
      setFormData((prev) => ({
        ...prev,
        typeCode: analysis.typeCode || prev.typeCode,
        amigoCatalogNumber: analysis.amigoCatalogNumber || prev.amigoCatalogNumber,
        name: analysis.name || prev.name,
        country: analysis.country || prev.country,
        year: analysis.year || prev.year,
        material: analysis.material || prev.material,
        size: analysis.size || prev.size,
        weight: analysis.weight || prev.weight,
        faceValue: analysis.faceValue || prev.faceValue,
        marketValueBRL: analysis.marketValueBRL || prev.marketValueBRL,
        marketValueUSD: analysis.marketValueUSD || prev.marketValueUSD,
        condition: analysis.condition || prev.condition,
        uniqueMarks: analysis.uniqueMarks || prev.uniqueMarks,
        description: analysis.description || prev.description,
        rarity: analysis.rarity || prev.rarity,
        variations: analysis.variations || prev.variations,
      }));
      if (analysis.sources && analysis.sources.length > 0) {
        setSources(analysis.sources);
      }
      if (analysis.probableDuplicateId) {
        setProbableDuplicateId(analysis.probableDuplicateId);
      }
    } catch (err: any) {
      setError(err.message || 'Falha ao analisar imagens.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateByAI = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await updateCoinInformation(formData);
      setFormData((prev) => ({
        ...prev,
        typeCode: analysis.typeCode || prev.typeCode,
        amigoCatalogNumber: analysis.amigoCatalogNumber || prev.amigoCatalogNumber,
        name: analysis.name || prev.name,
        country: analysis.country || prev.country,
        year: analysis.year || prev.year,
        material: analysis.material || prev.material,
        size: analysis.size || prev.size,
        weight: analysis.weight || prev.weight,
        faceValue: analysis.faceValue || prev.faceValue,
        marketValueBRL: analysis.marketValueBRL || prev.marketValueBRL,
        marketValueUSD: analysis.marketValueUSD || prev.marketValueUSD,
        condition: analysis.condition || prev.condition,
        uniqueMarks: analysis.uniqueMarks || prev.uniqueMarks,
        description: analysis.description || prev.description,
        rarity: analysis.rarity || prev.rarity,
        variations: analysis.variations || prev.variations,
      }));
      if (analysis.sources && analysis.sources.length > 0) {
        setSources(analysis.sources);
      }
    } catch (err: any) {
      setError(err.message || 'Falha ao atualizar informações por IA.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      obverseImageUrl,
      reverseImageUrl,
      detailImageUrls,
      sources,
    });
  };

  return (
    <div className="max-w-4xl mx-auto bg-[var(--color-charcoal-800)] rounded-3xl shadow-xl border border-white/10 overflow-hidden">
      <div className="p-6 border-b border-white/10 bg-black/20">
        <h2 className="text-2xl font-extrabold text-white tracking-tight">
          {initialData ? 'Editar Moeda' : 'Adicionar Nova Moeda'}
        </h2>
        <p className="text-zinc-400 mt-1">
          O número de catálogo (ex: BR-1R-1998-01) será gerado automaticamente com base no Código de Tipo.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-8">
        {error && (
          <div className="p-4 bg-red-900/30 text-red-400 rounded-xl text-sm border border-red-900/50">
            {error}
          </div>
        )}

        {/* Image Upload Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Fotos da Moeda</h3>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing || !obverseImageUrl || !reverseImageUrl}
              className="flex items-center space-x-2 bg-[var(--color-gold)]/20 text-[var(--color-gold)] hover:bg-[var(--color-gold)]/30 px-4 py-2 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-[var(--color-gold)]/30"
            >
              {isAnalyzing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Analisar com IA</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Anverso */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-300">Anverso (Frente)</label>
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
              <label className="block text-sm font-medium text-zinc-300">Reverso (Verso)</label>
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
              <label className="block text-sm font-medium text-zinc-300">Detalhes e Curiosidades (Até 3 fotos)</label>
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
          
          {isAnalyzing && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-50">
              <div className="bg-[var(--color-charcoal-800)] p-8 rounded-2xl shadow-2xl border border-white/10 flex flex-col items-center max-w-sm w-full mx-4">
                <Globe className="w-10 h-10 text-[var(--color-gold)] animate-pulse mb-4" />
                <p className="text-white font-bold text-lg text-center">Analisando e Buscando...</p>
                <p className="text-zinc-400 text-sm mt-2 text-center">Avaliando conservação (FC, MBC, etc) e identificando marcas únicas da peça.</p>
              </div>
            </div>
          )}
        </div>

        {probableDuplicateId && collection.find(c => c.id === probableDuplicateId) && (
          <div className="mb-6 p-5 bg-red-50 border border-red-200 rounded-xl">
            <h3 className="text-sm font-semibold text-red-800 mb-3 flex items-center">
              <Sparkles className="w-4 h-4 mr-2" />
              ALERTA DE DUPLICATA: A IA identificou que esta peça exata já está na sua coleção!
            </h3>
            <p className="text-xs text-red-600 mb-3">
              Com base nas marcas únicas (arranhões, desgaste, manchas), esta moeda parece ser a mesma peça física que o registro abaixo:
            </p>
            {(() => {
              const coin = collection.find(c => c.id === probableDuplicateId)!;
              const mainImage = coin.obverseImageUrl || coin.reverseImageUrl || coin.detailImageUrls?.[0];
              return (
                <div className="flex items-center space-x-3 bg-white p-3 rounded-lg border border-red-100 shadow-sm max-w-md">
                  <div className="w-12 h-12 bg-stone-100 rounded flex items-center justify-center overflow-hidden flex-shrink-0">
                    {mainImage ? (
                      <img src={mainImage} alt={coin.name} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-stone-300" />
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-bold text-stone-800 truncate">{coin.name}</span>
                    <span className="text-xs font-mono text-stone-600 truncate">{coin.catalogNumber}</span>
                    <span className="text-[10px] text-stone-500 truncate">Condição: {coin.condition || 'N/A'}</span>
                  </div>
                </div>
              );
            })()}
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                Cancelar (Voltar ao Catálogo)
              </button>
              <button
                type="button"
                onClick={() => setProbableDuplicateId(null)}
                className="px-4 py-2 bg-white text-red-700 border border-red-200 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors"
              >
                Continuar (Ignorar Suspeita)
              </button>
            </div>
          </div>
        )}

        {formData.typeCode && collection.filter(c => c.typeCode === formData.typeCode && c.id !== initialData?.id).length > 0 && (
          <div className="mb-6 p-5 bg-amber-50 border border-amber-200 rounded-xl">
            <h3 className="text-sm font-semibold text-amber-800 mb-3 flex items-center">
              <Info className="w-4 h-4 mr-2" />
              Atenção: Você já possui {collection.filter(c => c.typeCode === formData.typeCode && c.id !== initialData?.id).length} moeda(s) deste tipo registrada(s)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {collection.filter(c => c.typeCode === formData.typeCode && c.id !== initialData?.id).map(coin => {
                const mainImage = coin.obverseImageUrl || coin.reverseImageUrl || coin.detailImageUrls?.[0];
                return (
                  <div key={coin.id} className="flex items-center space-x-3 bg-white p-2 rounded-lg border border-amber-100 shadow-sm">
                    <div className="w-10 h-10 bg-stone-100 rounded flex items-center justify-center overflow-hidden flex-shrink-0">
                      {mainImage ? (
                        <img src={mainImage} alt={coin.name} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-stone-300" />
                      )}
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-xs font-bold text-stone-800 truncate">{coin.catalogNumber}</span>
                      <span className="text-[10px] text-stone-500 truncate">Condição: {coin.condition || 'N/A'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-stone-200">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Código de Tipo (Prefixo)</label>
            <input
              type="text"
              name="typeCode"
              value={formData.typeCode}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all font-mono text-sm text-stone-900"
              placeholder="Ex: BR-1R-PRA-1998"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Catálogo Amigo (Ref)</label>
            <input
              type="text"
              name="amigoCatalogNumber"
              value={formData.amigoCatalogNumber}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
              placeholder="Ex: C.123"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Nome Oficial / Título</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">País de Origem</label>
            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Ano de Cunhagem</label>
            <input
              type="text"
              name="year"
              value={formData.year}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Material</label>
            <input
              type="text"
              name="material"
              value={formData.material}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Tamanho da moeda (mm)</label>
            <input
              type="text"
              name="size"
              value={formData.size || ''}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
              placeholder="Ex: 27mm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Peso da moeda (g)</label>
            <input
              type="text"
              name="weight"
              value={formData.weight || ''}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
              placeholder="Ex: 7g"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Valor de Face</label>
            <input
              type="text"
              name="faceValue"
              value={formData.faceValue}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Condição (FC, S, MBC, BC, R, UTG)</label>
            <input
              type="text"
              name="condition"
              value={formData.condition}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
              placeholder="Ex: MBC (Muito Bem Conservada)"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-medium text-stone-700">Marcas Únicas da Peça (Impressão Digital)</label>
            <textarea
              name="uniqueMarks"
              value={formData.uniqueMarks}
              onChange={handleInputChange}
              rows={2}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all resize-none text-stone-900"
              placeholder="Ex: Pequeno arranhão no rosto da efígie, mancha escura na borda inferior..."
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Valor de Mercado (Brasil - R$)</label>
            <input
              type="text"
              name="marketValueBRL"
              value={formData.marketValueBRL}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Valor de Mercado (Mundo - US$)</label>
            <input
              type="text"
              name="marketValueUSD"
              value={formData.marketValueUSD}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Raridade</label>
            <input
              type="text"
              name="rarity"
              value={formData.rarity}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-stone-700">Variações Conhecidas</label>
            <input
              type="text"
              name="variations"
              value={formData.variations}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-stone-900"
            />
          </div>

          <div className="space-y-3 md:col-span-2">
            <label className="block text-sm font-medium text-stone-700">Sentido do Reverso</label>
            <div className="flex items-center space-x-6">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="reverseInverted"
                  checked={formData.reverseInverted}
                  onChange={handleCheckboxChange}
                  className="w-4 h-4 text-amber-600 border-stone-300 rounded focus:ring-amber-500"
                />
                <span className="text-sm text-stone-700">Reverso Invertido</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="reverseHorizontal"
                  checked={formData.reverseHorizontal}
                  onChange={handleCheckboxChange}
                  className="w-4 h-4 text-amber-600 border-stone-300 rounded focus:ring-amber-500"
                />
                <span className="text-sm text-stone-700">Reverso Horizontal</span>
              </label>
            </div>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="block text-sm font-medium text-stone-700">Contexto Histórico e Notas Gerais</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all resize-none text-stone-900"
            />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-stone-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 text-stone-600 hover:bg-stone-100 rounded-xl font-medium transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleUpdateByAI}
            disabled={isAnalyzing}
            className="px-6 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Atualizando...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Atualizar informação por IA</span>
              </>
            )}
          </button>
          <button
            type="submit"
            disabled={isAnalyzing}
            className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Salvar Moeda
          </button>
        </div>
      </form>
    </div>
  );
}
