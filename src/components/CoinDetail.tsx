import React, { useState } from 'react';
import { Coin } from '../types';
import { ArrowLeft, Edit, Trash2, Image as ImageIcon, ExternalLink, Fingerprint } from 'lucide-react';

interface CoinDetailProps {
  coin: Coin;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function CoinDetail({ coin, onBack, onEdit, onDelete }: CoinDetailProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!coin) return null;

  return (
    <div className="max-w-5xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-stone-500 hover:text-stone-800 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar para Coleção</span>
      </button>

      <div className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden flex flex-col md:flex-row">
        {/* Image Section */}
        <div className="md:w-2/5 bg-stone-100 relative flex flex-col items-center p-6 border-r border-stone-200">
          <div className="w-full flex-grow flex flex-col items-center justify-center space-y-8 py-4">
            {coin.obverseImageUrl && (
              <div className="text-center">
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2 block">Anverso</span>
                <img src={coin.obverseImageUrl} alt="Anverso" className="max-w-full max-h-[250px] object-contain drop-shadow-xl rounded-full" />
              </div>
            )}
            
            {coin.reverseImageUrl && (
              <div className="text-center">
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2 block">Reverso</span>
                <img src={coin.reverseImageUrl} alt="Reverso" className="max-w-full max-h-[250px] object-contain drop-shadow-xl rounded-full" />
              </div>
            )}

            {!coin.obverseImageUrl && !coin.reverseImageUrl && (
              <ImageIcon className="w-20 h-20 text-stone-300" />
            )}
          </div>

          {coin.detailImageUrls && coin.detailImageUrls.length > 0 && (
            <div className="w-full mt-6 pt-6 border-t border-stone-200">
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-3 block text-center">Detalhes</span>
              <div className="flex gap-3 overflow-x-auto justify-center pb-2">
                {coin.detailImageUrls.map((url, idx) => (
                  <img key={idx} src={url} alt={`Detalhe ${idx + 1}`} className="w-20 h-20 object-cover rounded-xl border border-stone-200 shadow-sm" />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="md:w-3/5 p-8 lg:p-10 flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="inline-block bg-stone-800 text-white px-3 py-1 rounded-lg text-sm font-mono shadow-sm mb-3">
                {coin.catalogNumber}
              </div>
              <h1 className="text-3xl font-serif font-bold text-stone-800 leading-tight">
                {coin.name}
              </h1>
              <p className="text-stone-500 mt-2 text-lg">
                {coin.country} {coin.year && `• ${coin.year}`}
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={onEdit}
                className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-full transition-colors"
                title="Editar moeda"
              >
                <Edit className="w-5 h-5" />
              </button>
              {isDeleting ? (
                <div className="flex items-center space-x-2 bg-red-50 rounded-full px-3 py-1">
                  <button
                    onClick={onDelete}
                    className="text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    Confirmar
                  </button>
                  <span className="text-stone-300">|</span>
                  <button
                    onClick={() => setIsDeleting(false)}
                    className="text-sm font-medium text-stone-500 hover:text-stone-700"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsDeleting(true)}
                  className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Excluir moeda"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-y-6 gap-x-8 mb-8">
            <DetailItem label="Valor de Face" value={coin.faceValue} />
            <DetailItem label="Material" value={coin.material} />
            <DetailItem label="Catálogo Amigo" value={coin.amigoCatalogNumber} />
            <DetailItem label="Condição (BR)" value={coin.condition} />
            <DetailItem label="Valor de Mercado (BRL)" value={coin.marketValueBRL} highlight />
            <DetailItem label="Valor de Mercado (USD)" value={coin.marketValueUSD} highlight />
            <DetailItem label="Raridade" value={coin.rarity} />
          </div>

          {coin.uniqueMarks && (
            <div className="pt-6 border-t border-stone-100 mb-6">
              <h3 className="text-sm font-semibold text-stone-800 uppercase tracking-wider mb-3 flex items-center space-x-2">
                <Fingerprint className="w-4 h-4 text-amber-600" />
                <span>Marcas Únicas (Impressão Digital)</span>
              </h3>
              <p className="text-stone-600 leading-relaxed bg-amber-50 p-4 rounded-xl border border-amber-100">
                {coin.uniqueMarks}
              </p>
            </div>
          )}

          {coin.description && (
            <div className="pt-6 border-t border-stone-100 mb-6">
              <h3 className="text-sm font-semibold text-stone-800 uppercase tracking-wider mb-3">
                Contexto Histórico e Notas
              </h3>
              <p className="text-stone-600 leading-relaxed whitespace-pre-wrap">
                {coin.description}
              </p>
            </div>
          )}

          {coin.sources && coin.sources.length > 0 && (
            <div className="mt-auto pt-6 border-t border-stone-100">
              <h3 className="text-sm font-semibold text-stone-800 uppercase tracking-wider mb-3">
                Fontes de Dados
              </h3>
              <ul className="space-y-2">
                {coin.sources.map((source, idx) => (
                  <li key={idx}>
                    <a 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-amber-600 hover:text-amber-700 text-sm flex items-center space-x-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span className="truncate max-w-[300px]">{source.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value, highlight = false }: { label: string; value?: string; highlight?: boolean }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">
        {label}
      </dt>
      <dd className={`text-lg ${highlight ? 'text-amber-700 font-semibold' : 'text-stone-800'}`}>
        {value}
      </dd>
    </div>
  );
}
