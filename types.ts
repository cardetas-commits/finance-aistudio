export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

// Initial default categories
export const DEFAULT_EXPENSE_CATEGORIES = [
  'Alimentação',
  'Transporte',
  'Saúde',
  'Educação',
  'Entretenimento',
  'Utilities (Água/Luz/Net)',
  'Compras',
  'Impostos',
  'Outras Despesas'
];

export const DEFAULT_INCOME_CATEGORIES = [
  'Salário',
  'Freelance',
  'Investimentos',
  'Bônus',
  'Outras Receitas'
];

export const CATEGORIES = {
  EXPENSE: DEFAULT_EXPENSE_CATEGORIES,
  INCOME: DEFAULT_INCOME_CATEGORIES,
};