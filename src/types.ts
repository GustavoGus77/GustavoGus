export interface Coin {
  id: string;
  catalogNumber: string; // Ex: BR-1R-PRA-1998-01
  typeCode: string; // Ex: BR-1R-PRA-1998
  amigoCatalogNumber: string; // Referência ao Catálogo Amigo
  name: string;
  country: string;
  year: string;
  material: string;
  size?: string;
  weight?: string;
  faceValue: string;
  marketValueBRL: string;
  marketValueUSD: string;
  condition: string;
  uniqueMarks: string;
  description: string;
  rarity?: string;
  variations?: string;
  reverseInverted?: boolean;
  reverseHorizontal?: boolean;
  obverseImageUrl: string | null;
  reverseImageUrl: string | null;
  detailImageUrls: string[];
  createdAt: number;
  sources?: Array<{ title: string; uri: string }>;
}

export type ViewState = 
  | { type: 'list' }
  | { type: 'add'; initialData?: Partial<Coin> }
  | { type: 'edit'; coinId: string }
  | { type: 'detail'; coinId: string }
  | { type: 'identify' }
  | { type: 'stats' }
  | { type: 'report' };
