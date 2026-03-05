import React, { useState, useEffect } from 'react';
import { Coins } from 'lucide-react';
import { Coin, ViewState } from './types';
import CoinList from './components/CoinList';
import CoinForm from './components/CoinForm';
import CoinDetail from './components/CoinDetail';
import CoinIdentification from './components/CoinIdentification';
import ReportGenerator from './components/ReportGenerator';
import StatsPage from './components/StatsPage';
import Logo from './components/Logo';

export default function App() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [view, setView] = useState<ViewState>({ type: 'list' });

  // Load coins from localStorage on mount
  useEffect(() => {
    const savedCoins = localStorage.getItem('coin_collection');
    if (savedCoins) {
      try {
        const parsed = JSON.parse(savedCoins);
        if (Array.isArray(parsed)) {
          setCoins(parsed);
        }
      } catch (e) {
        console.error('Failed to parse saved coins', e);
      }
    }
  }, []);

  // Save coins to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('coin_collection', JSON.stringify(coins));
  }, [coins]);

  const handleAddCoin = (coinData: Omit<Coin, 'id' | 'createdAt' | 'catalogNumber'>) => {
    // Generate Catalog Number
    const typeCode = coinData.typeCode || 'UNKNOWN';
    const existingOfType = coins.filter(c => c.typeCode === typeCode);
    const suffix = (existingOfType.length + 1).toString().padStart(3, '0'); // Changed to 3 digits for better scaling
    const catalogNumber = `${typeCode}-${suffix}`;

    const newCoin: Coin = {
      ...coinData,
      id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      catalogNumber,
      createdAt: Date.now(),
    };
    setCoins((prev) => [newCoin, ...prev]);
    setView({ type: 'list' });
  };

  const handleEditCoin = (coinData: Omit<Coin, 'id' | 'createdAt' | 'catalogNumber'>) => {
    if (view.type !== 'edit') return;
    
    setCoins((prev) =>
      prev.map((c) => {
        if (c.id === view.coinId) {
          // If typeCode changed, we might want to regenerate catalogNumber, 
          // but for simplicity and stability, we keep the original catalogNumber unless manually changed.
          // Since catalogNumber isn't in the form, it stays the same.
          return { ...c, ...coinData };
        }
        return c;
      })
    );
    setView({ type: 'detail', coinId: view.coinId });
  };

  const handleDeleteCoin = (id: string) => {
    setCoins((prev) => prev.filter((c) => c.id !== id));
    setView({ type: 'list' });
  };

  return (
    <div className="min-h-screen bg-[var(--color-charcoal-900)] font-sans text-white selection:bg-[var(--color-gold)] selection:text-white">
      {/* Header */}
      <header className="bg-[var(--color-charcoal-900)] border-b border-white/10 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            className="flex items-center space-x-3 cursor-pointer"
            onClick={() => setView({ type: 'list' })}
          >
            <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center bg-[var(--color-charcoal-800)] border border-white/10">
              <Logo className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Moneta
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view.type === 'list' && (
          <CoinList
            coins={coins}
            onAddClick={() => setView({ type: 'add' })}
            onCoinClick={(id) => setView({ type: 'detail', coinId: id })}
            onImageSearchClick={() => setView({ type: 'identify' })}
            onDeleteClick={handleDeleteCoin}
            onReportClick={() => setView({ type: 'report' })}
            onStatsClick={() => setView({ type: 'stats' })}
          />
        )}

        {view.type === 'add' && (
          <CoinForm
            collection={coins}
            initialData={view.initialData as Coin | undefined}
            onSave={handleAddCoin}
            onCancel={() => setView({ type: 'list' })}
          />
        )}

        {view.type === 'edit' && (
          <CoinForm
            collection={coins}
            initialData={coins.find((c) => c.id === view.coinId)}
            onSave={handleEditCoin}
            onCancel={() => setView({ type: 'detail', coinId: view.coinId })}
          />
        )}

        {view.type === 'detail' && (
          <CoinDetail
            coin={coins.find((c) => c.id === view.coinId)!}
            onBack={() => setView({ type: 'list' })}
            onEdit={() => setView({ type: 'edit', coinId: view.coinId })}
            onDelete={() => handleDeleteCoin(view.coinId)}
          />
        )}

        {view.type === 'identify' && (
          <CoinIdentification
            onAddIdentifiedCoin={(data) => setView({ type: 'add', initialData: data })}
            onCancel={() => setView({ type: 'list' })}
          />
        )}

        {view.type === 'report' && (
          <ReportGenerator
            coins={coins}
            onCancel={() => setView({ type: 'list' })}
          />
        )}

        {view.type === 'stats' && (
          <StatsPage
            coins={coins}
            onBack={() => setView({ type: 'list' })}
            onCoinClick={(id) => setView({ type: 'detail', coinId: id })}
          />
        )}
      </main>
    </div>
  );
}
