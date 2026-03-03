import React, { useState } from 'react';
import { Coin } from '../types';
import { Image as ImageIcon, Plus, Sparkles, Search, Camera, Trash2, ArrowDownUp, FileText, BarChart } from 'lucide-react';

interface CoinListProps {
  coins: Coin[];
  onAddClick: () => void;
  onCoinClick: (id: string) => void;
  onImageSearchClick: () => void;
  onDeleteClick: (id: string) => void;
  onReportClick: () => void;
  onStatsClick: () => void;
}

export default function CoinList({ coins, onAddClick, onCoinClick, onImageSearchClick, onDeleteClick, onReportClick, onStatsClick }: CoinListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('created_desc');
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const filteredCoins = coins.filter(coin => {
    const query = searchQuery.toLowerCase();
    return (
      coin.name.toLowerCase().includes(query) ||
      coin.catalogNumber.toLowerCase().includes(query) ||
      coin.year.toLowerCase().includes(query) ||
      coin.country.toLowerCase().includes(query) ||
      (coin.amigoCatalogNumber && coin.amigoCatalogNumber.toLowerCase().includes(query))
    );
  });

  const sortedCoins = [...filteredCoins].sort((a, b) => {
    switch (sortBy) {
      case 'created_desc': return b.createdAt - a.createdAt;
      case 'created_asc': return a.createdAt - b.createdAt;
      case 'year_desc': return parseInt(b.year || '0') - parseInt(a.year || '0');
      case 'year_asc': return parseInt(a.year || '0') - parseInt(b.year || '0');
      case 'value_desc': return parseCurrency(b.marketValueBRL) - parseCurrency(a.marketValueBRL);
      case 'value_asc': return parseCurrency(a.marketValueBRL) - parseCurrency(b.marketValueBRL);
      case 'material_asc': return (a.material || '').localeCompare(b.material || '');
      case 'name_asc': return a.name.localeCompare(b.name);
      default: return 0;
    }
  });

    if (coins.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div className="w-20 h-20 bg-[var(--color-charcoal-800)] rounded-full flex items-center justify-center mb-6 border border-white/10">
            <ImageIcon className="w-10 h-10 text-[var(--color-gold)]" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Sua coleção está vazia</h2>
          <p className="text-zinc-400 max-w-md mb-8">
            Comece a construir seu catálogo digital de moedas. Tire fotos e deixe nossa IA buscar em bancos de dados globais para extrair todos os detalhes.
          </p>
          <button
            onClick={onAddClick}
            className="flex items-center space-x-2 bg-[var(--color-gold)] hover:bg-[var(--color-gold-hover)] text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            <span>Adicionar Primeira Moeda</span>
          </button>
        </div>
      );
    }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          Minha Coleção <span className="text-zinc-500 text-xl font-normal ml-2">({coins.length})</span>
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onStatsClick}
            className="flex items-center space-x-2 bg-transparent hover:bg-white/5 text-[var(--color-gold)] px-4 py-2 rounded-xl font-medium transition-colors text-sm border border-[var(--color-gold)]"
            title="Estatísticas da Coleção"
          >
            <BarChart className="w-4 h-4" />
            <span className="hidden sm:inline">Estatísticas</span>
          </button>
          <button
            onClick={onReportClick}
            className="flex items-center space-x-2 bg-transparent hover:bg-white/5 text-[var(--color-gold)] px-4 py-2 rounded-xl font-medium transition-colors text-sm border border-[var(--color-gold)]"
            title="Gerar Relatório em Texto"
          >
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">Relatório</span>
          </button>
          <button
            onClick={onImageSearchClick}
            className="flex items-center space-x-2 bg-transparent hover:bg-white/5 text-[var(--color-gold)] px-4 py-2 rounded-xl font-medium transition-colors text-sm border border-[var(--color-gold)]"
            title="Identificar Moeda"
          >
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">Identificar Moeda</span>
          </button>
          <button
            onClick={onAddClick}
            className="flex items-center space-x-2 bg-[var(--color-gold)] hover:bg-[var(--color-gold-hover)] text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-sm text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Moeda</span>
          </button>
        </div>
      </div>

      {/* Search and Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-zinc-500" />
          </div>
          <input
            type="text"
            placeholder="Buscar por nome, ano, país ou número de catálogo..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-3 border border-white/10 rounded-xl leading-5 bg-[var(--color-charcoal-800)] text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[var(--color-gold)] focus:border-[var(--color-gold)] sm:text-sm transition-all"
          />
        </div>
        <div className="relative min-w-[220px]">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <ArrowDownUp className="h-4 w-4 text-zinc-500" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="block w-full pl-10 pr-8 py-3 border border-white/10 rounded-xl leading-5 bg-[var(--color-charcoal-800)] text-white focus:outline-none focus:ring-1 focus:ring-[var(--color-gold)] focus:border-[var(--color-gold)] sm:text-sm transition-all appearance-none"
          >
            <option value="created_desc">Mais Recentes</option>
            <option value="created_asc">Mais Antigas (Registro)</option>
            <option value="year_desc">Ano (Mais Novas)</option>
            <option value="year_asc">Ano (Mais Velhas)</option>
            <option value="value_desc">Maior Valor (R$)</option>
            <option value="value_asc">Menor Valor (R$)</option>
            <option value="material_asc">Material (A-Z)</option>
            <option value="name_asc">Nome (A-Z)</option>
          </select>
        </div>
      </div>

      {sortedCoins.length === 0 ? (
        <div className="text-center py-12 text-zinc-500">
          Nenhuma moeda encontrada para "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedCoins.map((coin) => {
            const mainImage = coin.obverseImageUrl || coin.reverseImageUrl || coin.detailImageUrls?.[0];
            
            return (
              <div
                key={coin.id}
                onClick={() => onCoinClick(coin.id)}
                className="bg-[var(--color-charcoal-800)] rounded-3xl overflow-hidden hover:ring-2 hover:ring-[var(--color-gold)] transition-all cursor-pointer group flex flex-col h-full relative"
              >
                <div className="aspect-square relative overflow-hidden flex items-center justify-center p-6 bg-black/20">
                  {mainImage ? (
                    <img
                      src={mainImage}
                      alt={coin.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow-2xl"
                    />
                  ) : (
                    <ImageIcon className="w-12 h-12 text-zinc-700" />
                  )}
                  
                  {/* Price Badge (Crimson Red) */}
                  {coin.marketValueBRL && (
                    <div className="absolute top-4 right-4 bg-[var(--color-crimson)] px-3 py-1.5 rounded-lg text-sm font-bold text-white shadow-lg z-10">
                      {coin.marketValueBRL}
                    </div>
                  )}
                </div>
                
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="font-extrabold text-white text-lg truncate tracking-tight" title={coin.name}>
                    {coin.name}
                  </h3>
                  
                  <div className="text-sm text-zinc-400 mt-1 flex items-center justify-between">
                    <span className="truncate pr-2">{coin.country || 'Origem desconhecida'}</span>
                    <span>{coin.year || 'N/D'}</span>
                  </div>
                  
                  <div className="mt-auto pt-5 flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      {coin.material && (
                        <span className="text-[10px] uppercase tracking-widest font-bold bg-zinc-800 border border-zinc-700 text-zinc-300 px-3 py-1.5 rounded-md">
                          {coin.material.split(' ')[0]} {/* Show main material */}
                        </span>
                      )}
                    </div>
                    
                    {deletingId === coin.id ? (
                      <div className="flex items-center space-x-2 bg-red-500/10 rounded-lg px-2 py-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteClick(coin.id);
                          }}
                          className="text-xs font-medium text-red-400 hover:text-red-300"
                        >
                          Confirmar
                        </button>
                        <span className="text-zinc-600">|</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingId(null);
                          }}
                          className="text-xs font-medium text-zinc-400 hover:text-zinc-300"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingId(coin.id);
                        }}
                        className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="Excluir moeda"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
