import React, { useState } from 'react';
import { Coin } from '../types';
import { Download, ArrowLeft, CheckSquare, Square } from 'lucide-react';

interface ReportGeneratorProps {
  coins: Coin[];
  onCancel: () => void;
}

type FieldKey = keyof Coin;

interface FieldOption {
  key: FieldKey;
  label: string;
}

const AVAILABLE_FIELDS: FieldOption[] = [
  { key: 'catalogNumber', label: 'Número de Catálogo' },
  { key: 'amigoCatalogNumber', label: 'Catálogo Amigo' },
  { key: 'name', label: 'Nome Oficial' },
  { key: 'country', label: 'País' },
  { key: 'year', label: 'Ano' },
  { key: 'material', label: 'Material' },
  { key: 'faceValue', label: 'Valor de Face' },
  { key: 'condition', label: 'Condição (BR)' },
  { key: 'marketValueBRL', label: 'Valor (BRL)' },
  { key: 'marketValueUSD', label: 'Valor (USD)' },
  { key: 'rarity', label: 'Raridade' },
  { key: 'uniqueMarks', label: 'Marcas Únicas' },
  { key: 'variations', label: 'Variações' },
  { key: 'description', label: 'Descrição/História' },
];

export default function ReportGenerator({ coins, onCancel }: ReportGeneratorProps) {
  const [selectedFields, setSelectedFields] = useState<Set<FieldKey>>(
    new Set(['catalogNumber', 'name', 'year', 'country', 'condition', 'marketValueBRL'])
  );

  const toggleField = (key: FieldKey) => {
    const newSet = new Set(selectedFields);
    if (newSet.has(key)) {
      newSet.delete(key);
    } else {
      newSet.add(key);
    }
    setSelectedFields(newSet);
  };

  const generateReport = () => {
    if (coins.length === 0) {
      alert('A coleção está vazia.');
      return;
    }

    const fieldsToInclude = AVAILABLE_FIELDS.filter(f => selectedFields.has(f.key));
    
    let reportContent = `RELATÓRIO DA COLEÇÃO DE MOEDAS\n`;
    reportContent += `Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}\n`;
    reportContent += `Total de moedas: ${coins.length}\n`;
    reportContent += `========================================================\n\n`;

    coins.forEach((coin, index) => {
      reportContent += `--- Moeda ${index + 1} ---\n`;
      fieldsToInclude.forEach(field => {
        const value = coin[field.key];
        if (value) {
          // Clean up newlines for better formatting in text file
          const cleanValue = String(value).replace(/\n/g, ' ');
          reportContent += `${field.label}: ${cleanValue}\n`;
        }
      });
      reportContent += `\n`;
    });

    // Create blob and download
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Relatorio_Moedas_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-stone-200 flex items-center justify-between bg-stone-50">
        <div className="flex items-center space-x-4">
          <button
            onClick={onCancel}
            className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-200 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-serif font-semibold text-stone-800">
            Gerar Relatório
          </h2>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <p className="text-stone-600 mb-6">
          Selecione quais informações você deseja incluir no relatório de texto (.txt) da sua coleção.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {AVAILABLE_FIELDS.map((field) => (
            <div 
              key={field.key}
              onClick={() => toggleField(field.key)}
              className={`flex items-center p-3 rounded-xl border cursor-pointer transition-colors ${
                selectedFields.has(field.key) 
                  ? 'border-amber-500 bg-amber-50 text-amber-900' 
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
              }`}
            >
              {selectedFields.has(field.key) ? (
                <CheckSquare className="w-5 h-5 text-amber-600 mr-3 flex-shrink-0" />
              ) : (
                <Square className="w-5 h-5 text-stone-400 mr-3 flex-shrink-0" />
              )}
              <span className="font-medium">{field.label}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-6 border-t border-stone-200">
          <button
            onClick={generateReport}
            disabled={selectedFields.size === 0 || coins.length === 0}
            className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-700 disabled:bg-stone-300 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm"
          >
            <Download className="w-5 h-5" />
            <span>Baixar Relatório (.txt)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
