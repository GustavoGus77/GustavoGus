import { GoogleGenAI, Type } from '@google/genai';
import { Coin } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface CollectionAnalysisResult {
  series: Array<{
    name: string;
    isComplete: boolean;
    missingCoins: string[];
    coinsInCollection: string[]; // IDs or names
    description: string;
  }>;
  forSale: Array<{
    coinId: string;
    reason: string;
  }>;
}

export async function analyzeCollection(collection: Coin[]): Promise<CollectionAnalysisResult> {
  if (collection.length === 0) {
    return { series: [], forSale: [] };
  }

  const simplifiedCollection = collection.map(c => ({
    id: c.id,
    name: c.name,
    country: c.country,
    year: c.year,
    material: c.material,
    faceValue: c.faceValue,
    marketValueBRL: c.marketValueBRL,
    condition: c.condition,
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analise a seguinte coleção de moedas e identifique:
    1. "Possíveis séries": Identifique séries de moedas (ex: "Série Plano Real 1ª Família", "Moedas das Olimpíadas", "Série Vicentina"). Indique se a série está completa na coleção ou quais moedas faltam (1 ou 2 moedas faltando, ou mais).
    2. "Boas para venda": Identifique moedas repetidas (mesmo tipo/ano, manter a em melhor estado), moedas de valor muito baixo que não fazem parte de nenhuma série importante, ou moedas avulsas sem relevância para o conjunto. O objetivo é manter peças importantes e sugerir a venda das menos importantes.

    Coleção:
    ${JSON.stringify(simplifiedCollection)}
    
    Retorne em JSON com o seguinte formato:
    {
      "series": [
        {
          "name": "Nome da Série",
          "isComplete": boolean,
          "missingCoins": ["Nome da moeda 1", "Nome da moeda 2"],
          "coinsInCollection": ["Nome da moeda na coleção 1"],
          "description": "Breve descrição da série e seu status na coleção"
        }
      ],
      "forSale": [
        {
          "coinId": "ID da moeda sugerida para venda",
          "reason": "Justificativa (ex: Repetida, valor baixo e fora de série, etc)"
        }
      ]
    }`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          series: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                isComplete: { type: Type.BOOLEAN },
                missingCoins: { type: Type.ARRAY, items: { type: Type.STRING } },
                coinsInCollection: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING },
              }
            }
          },
          forSale: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                coinId: { type: Type.STRING },
                reason: { type: Type.STRING },
              }
            }
          }
        }
      }
    }
  });

  let jsonStr = response.text?.trim() || '{"series":[],"forSale":[]}';
  if (jsonStr.startsWith('```json')) {
    jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');
  } else if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```\n?/, '').replace(/\n?```$/, '');
  }
  
  return JSON.parse(jsonStr);
}
export interface CoinAnalysisResult {
  typeCode: string;
  amigoCatalogNumber: string;
  name: string;
  country: string;
  year: string;
  material: string;
  size: string;
  weight: string;
  faceValue: string;
  marketValueBRL: string;
  marketValueUSD: string;
  condition: string;
  uniqueMarks: string;
  description: string;
  rarity: string;
  variations: string;
  sources: Array<{ title: string; uri: string }>;
  probableDuplicateId?: string;
}

export async function analyzeCoinImages(images: Array<{base64: string, mimeType: string}>, collection: any[] = []): Promise<CoinAnalysisResult> {
  try {
    const imageParts = images.filter(img => img.base64).map(img => ({
      inlineData: {
        data: img.base64,
        mimeType: img.mimeType,
      }
    }));

    let collectionContext = '';
    if (collection.length > 0) {
      const simplifiedCollection = collection.map(c => ({
        id: c.id,
        name: c.name,
        year: c.year,
        uniqueMarks: c.uniqueMarks
      }));
      collectionContext = `\n\n6. VERIFICAÇÃO DE DUPLICATA EXTREMAMENTE RIGOROSA: Compare a moeda das imagens com a seguinte lista de moedas já cadastradas.
      REGRA 1: Se o nome, país, ano ou valor da moeda nas imagens for diferente de uma moeda da lista, ELA DEFINITIVAMENTE NÃO É UMA DUPLICATA.
      REGRA 2: Mesmo que seja do mesmo ano e valor, retorne um ID em "probableDuplicateId" APENAS SE as marcas únicas (arranhões, manchas de oxidação, desgaste) forem EXATAMENTE IGUAIS nos mesmos lugares, provando ser a mesma peça física.
      REGRA 3: Na dúvida, ou se for apenas uma moeda parecida, retorne uma string vazia "".
      Lista: ${JSON.stringify(simplifiedCollection)}`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          ...imageParts,
          {
            text: `Analise estas imagens de uma moeda (anverso, reverso e/ou detalhes).
            1. Identifique seu nome oficial, país, ano, material, tamanho (diâmetro em mm), peso (em g) e valor de face.
            2. Crie um 'typeCode' curto que represente este tipo exato de moeda (Ex: BR-1R-PRA-1998 para 1 Real do Brasil, Prata, de 1998).
            3. Avalie o estado de conservação usando ESTRITAMENTE a escala brasileira: FC (Flor de Cunho), S (Soberba), MBC (Muito Bem Conservada), BC (Bem Conservada), R (Regular), ou UTG (Um Tanto Gasta). Justifique brevemente.
            4. Descreva 'uniqueMarks': identifique marcas únicas DESTA PEÇA ESPECÍFICA (arranhões exatos, manchas de oxidação, batidas na borda) que a diferenciam de outras moedas idênticas.
            5. Use a Busca do Google para encontrar valor de mercado (BRL e USD), raridade, variações, história e o número de referência no Catálogo Amigo (se for uma moeda brasileira).${collectionContext}
            Retorne em JSON em português.`,
          },
        ],
      },
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            typeCode: { type: Type.STRING, description: 'Código de tipo da moeda (ex: BR-1R-PRA-1998)' },
            amigoCatalogNumber: { type: Type.STRING, description: 'Número de referência no Catálogo Amigo (se aplicável)' },
            name: { type: Type.STRING, description: 'Nome oficial ou título da moeda' },
            country: { type: Type.STRING, description: 'País de origem' },
            year: { type: Type.STRING, description: 'Ano de cunhagem' },
            material: { type: Type.STRING, description: 'Material ou composição' },
            size: { type: Type.STRING, description: 'Diâmetro ou tamanho da moeda (ex: 27mm)' },
            weight: { type: Type.STRING, description: 'Peso da moeda (ex: 7g)' },
            faceValue: { type: Type.STRING, description: 'Valor de face da moeda' },
            marketValueBRL: { type: Type.STRING, description: 'Valor estimado no Brasil (BRL)' },
            marketValueUSD: { type: Type.STRING, description: 'Valor estimado no mundo (USD)' },
            condition: { type: Type.STRING, description: 'Estado de conservação (FC, S, MBC, BC, R, UTG) com breve justificativa' },
            uniqueMarks: { type: Type.STRING, description: 'Marcas únicas desta peça específica (arranhões, manchas, desgaste específico) para identificação futura' },
            description: { type: Type.STRING, description: 'Contexto histórico e detalhes' },
            rarity: { type: Type.STRING, description: 'Índice de raridade' },
            variations: { type: Type.STRING, description: 'Variações conhecidas' },
            probableDuplicateId: { type: Type.STRING, description: 'ID da moeda da coleção se for a mesma peça física, ou string vazia' },
          },
        },
      },
    });

    let jsonStr = response.text?.trim() || '{}';
    // Handle potential markdown formatting even with responseMimeType
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```\n?/, '').replace(/\n?```$/, '');
    }
    
    const parsed = JSON.parse(jsonStr);
    
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = Array.isArray(chunks) 
      ? chunks.map((c: any) => c.web).filter(Boolean) 
      : [];

    return {
      ...parsed,
      sources
    } as CoinAnalysisResult;
  } catch (error: any) {
    console.error('Error analyzing coin image:', error);
    throw new Error(`Falha ao analisar as imagens da moeda. Detalhe: ${error.message || 'Erro desconhecido'}`);
  }
}

export async function updateCoinInformation(coinData: any): Promise<CoinAnalysisResult> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            text: `Revise e atualize as informações desta moeda com base nos dados fornecidos pelo usuário.
            Dados atuais:
            Nome: ${coinData.name}
            País: ${coinData.country}
            Ano: ${coinData.year}
            Material: ${coinData.material}
            Valor de Face: ${coinData.faceValue}
            Condição: ${coinData.condition}
            Reverso Invertido: ${coinData.reverseInverted ? 'Sim' : 'Não'}
            Reverso Horizontal: ${coinData.reverseHorizontal ? 'Sim' : 'Não'}
            
            1. Mantenha os dados corretos fornecidos pelo usuário.
            2. Atualize o valor de mercado (BRL e USD) considerando o ano, condição, material e o sentido do reverso (moedas com reverso invertido ou horizontal podem ter valores muito diferentes).
            3. Atualize a raridade, variações, história e o número de referência no Catálogo Amigo (se for uma moeda brasileira).
            4. Se o ano ou país mudou, atualize o 'typeCode' de acordo.
            Retorne em JSON em português.`,
          },
        ],
      },
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            typeCode: { type: Type.STRING, description: 'Código de tipo da moeda (ex: BR-1R-PRA-1998)' },
            amigoCatalogNumber: { type: Type.STRING, description: 'Número de referência no Catálogo Amigo (se aplicável)' },
            name: { type: Type.STRING, description: 'Nome oficial ou título da moeda' },
            country: { type: Type.STRING, description: 'País de origem' },
            year: { type: Type.STRING, description: 'Ano de cunhagem' },
            material: { type: Type.STRING, description: 'Material ou composição' },
            faceValue: { type: Type.STRING, description: 'Valor de face da moeda' },
            marketValueBRL: { type: Type.STRING, description: 'Valor estimado no Brasil (BRL)' },
            marketValueUSD: { type: Type.STRING, description: 'Valor estimado no mundo (USD)' },
            condition: { type: Type.STRING, description: 'Estado de conservação (FC, S, MBC, BC, R, UTG) com breve justificativa' },
            uniqueMarks: { type: Type.STRING, description: 'Marcas únicas desta peça específica (arranhões, manchas, desgaste específico) para identificação futura' },
            description: { type: Type.STRING, description: 'Contexto histórico e detalhes' },
            rarity: { type: Type.STRING, description: 'Índice de raridade' },
            variations: { type: Type.STRING, description: 'Variações conhecidas' },
            size: { type: Type.STRING, description: 'Tamanho da moeda em milímetros' },
            weight: { type: Type.STRING, description: 'Peso da moeda em gramas' },
          },
        },
      },
    });

    let jsonStr = response.text?.trim() || '{}';
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```\n?/, '').replace(/\n?```$/, '');
    }
    
    const parsed = JSON.parse(jsonStr);
    
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = Array.isArray(chunks) 
      ? chunks.map((c: any) => c.web).filter(Boolean) 
      : [];

    return {
      typeCode: parsed.typeCode || '',
      amigoCatalogNumber: parsed.amigoCatalogNumber || '',
      name: parsed.name || '',
      country: parsed.country || '',
      year: parsed.year || '',
      material: parsed.material || '',
      faceValue: parsed.faceValue || '',
      marketValueBRL: parsed.marketValueBRL || '',
      marketValueUSD: parsed.marketValueUSD || '',
      condition: parsed.condition || '',
      uniqueMarks: parsed.uniqueMarks || '',
      description: parsed.description || '',
      rarity: parsed.rarity || '',
      variations: parsed.variations || '',
      size: parsed.size || '',
      weight: parsed.weight || '',
      sources: sources,
    };
  } catch (error) {
    console.error('Error updating coin information:', error);
    throw new Error('Não foi possível atualizar as informações da moeda. Tente novamente.');
  }
}

export interface CoinIdentificationResult {
  matchId: string | null;
  suggestedIds: string[];
}

export async function identifyCoinInCollection(base64Image: string, mimeType: string, collection: any[]): Promise<CoinIdentificationResult> {
  try {
    const simplifiedCollection = collection.map(c => ({
      id: c.id,
      catalogNumber: c.catalogNumber,
      name: c.name,
      country: c.country,
      year: c.year,
      material: c.material,
      condition: c.condition,
      uniqueMarks: c.uniqueMarks
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType } },
          { text: `Aqui está a imagem de uma moeda. Abaixo está a lista de moedas na minha coleção em formato JSON:\n\n${JSON.stringify(simplifiedCollection)}\n\n1. Analise a imagem cuidadosamente, prestando atenção especial a arranhões, manchas, desgaste e amassados (uniqueMarks). Esta moeda exata da imagem é alguma das moedas da lista? Se sim, retorne o ID em "matchId".\n2. Se NÃO houver correspondência exata, sugira até 3 moedas da coleção que sejam semelhantes em termos de país, ano, material ou design geral. Retorne os IDs dessas moedas semelhantes em "suggestedIds".` }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchId: { type: Type.STRING, description: 'O ID da moeda correspondente, ou string vazia se não encontrar' },
            suggestedIds: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'IDs de moedas semelhantes caso não haja correspondência exata' }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}') || {};
    return {
      matchId: parsed.matchId || null,
      suggestedIds: Array.isArray(parsed.suggestedIds) ? parsed.suggestedIds : []
    };
  } catch (error) {
    console.error('Error identifying coin:', error);
    throw new Error('Falha ao buscar a moeda por imagem.');
  }
}
