import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import * as XLSX from 'xlsx';
import { SettingsIcon } from './Icons';
import CategoryManager from './CategoryManager';

interface TransactionListProps {
  transactions: Transaction[];
  onUpdateCategory: (id: string, newCategory: string) => void;
  onDelete: (id: string) => void;
  onAddCategory: (type: 'INCOME' | 'EXPENSE', newCategory: string) => void;
  onDeleteCategory: (type: 'INCOME' | 'EXPENSE', category: string) => void;
  onMoveCategory: (type: 'INCOME' | 'EXPENSE', category: string, direction: 'UP' | 'DOWN') => void;
  expenseCategories: string[];
  incomeCategories: string[];
}

const TransactionList: React.FC<TransactionListProps> = ({ 
  transactions, 
  onUpdateCategory, 
  onDelete, 
  onAddCategory,
  onDeleteCategory,
  onMoveCategory,
  expenseCategories,
  incomeCategories 
}) => {
  const [filterType, setFilterType] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Category Manager State
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [managerInitialTab, setManagerInitialTab] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');

  // Extract all unique categories for the filter dropdown
  const allCategories = useMemo(() => {
    const cats = new Set([...expenseCategories, ...incomeCategories]);
    return Array.from(cats).sort();
  }, [expenseCategories, incomeCategories]);

  const filteredTransactions = transactions.filter(t => {
    const matchesType = filterType === 'ALL' || t.type === filterType;
    const matchesCategory = filterCategory === 'ALL' || t.category === filterCategory;
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesCategory && matchesSearch;
  });

  // Sort by date descending
  filteredTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredTransactions.map(t => ({
      Data: t.date,
      Descricao: t.description,
      Valor: t.amount,
      Tipo: t.type === 'INCOME' ? 'Receita' : 'Despesa',
      Categoria: t.category
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transacoes");
    XLSX.writeFile(wb, "financas_export.xlsx");
  };

  const handleCategoryChange = (transaction: Transaction, value: string) => {
    if (value === '__NEW__') {
      // Instead of window.prompt, open the proper manager
      setManagerInitialTab(transaction.type);
      setIsManagerOpen(true);
    } else {
      onUpdateCategory(transaction.id, value);
    }
  };

  return (
    <>
      <CategoryManager 
        isOpen={isManagerOpen}
        onClose={() => setIsManagerOpen(false)}
        expenseCategories={expenseCategories}
        incomeCategories={incomeCategories}
        onAddCategory={onAddCategory}
        onDeleteCategory={onDeleteCategory}
        onMoveCategory={onMoveCategory}
        initialTab={managerInitialTab}
      />

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col h-full">
        <div className="p-4 border-b border-gray-100 dark:border-slate-700 flex flex-col xl:flex-row gap-4 justify-between items-center">
          <h3 className="text-lg font-semibold dark:text-white">Todas as Transações</h3>
          
          <div className="flex flex-wrap gap-2 w-full xl:w-auto items-center">
             <div className="relative flex-1 min-w-[150px]">
               <input
                type="text"
                placeholder="Pesquisar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-3 pr-4 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="ALL">Todos os Tipos</option>
              <option value="INCOME">Receitas</option>
              <option value="EXPENSE">Despesas</option>
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 max-w-[150px]"
            >
              <option value="ALL">Todas Categorias</option>
              {allCategories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <button
              onClick={() => {
                setManagerInitialTab('EXPENSE');
                setIsManagerOpen(true);
              }}
              className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors border border-gray-200 dark:border-slate-600"
              title="Gerir Categorias"
            >
              <SettingsIcon />
            </button>

            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition-colors"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Exportar
            </button>
          </div>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-50 dark:bg-slate-700/50 text-gray-700 dark:text-gray-200 font-medium sticky top-0 backdrop-blur-sm z-10">
              <tr>
                <th className="px-6 py-3">Data</th>
                <th className="px-6 py-3">Descrição</th>
                <th className="px-6 py-3">Categoria</th>
                <th className="px-6 py-3 text-right">Valor</th>
                <th className="px-6 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {filteredTransactions.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-3 whitespace-nowrap">{t.date}</td>
                  <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{t.description}</td>
                  <td className="px-6 py-3">
                    <select
                      value={t.category}
                      onChange={(e) => handleCategoryChange(t, e.target.value)}
                      className="bg-transparent border-b border-dashed border-gray-300 dark:border-slate-600 focus:outline-none focus:border-primary text-xs py-1 cursor-pointer hover:text-primary max-w-[150px] truncate"
                    >
                       <optgroup label="Despesas">
                        {expenseCategories.map(c => <option key={c} value={c}>{c}</option>)}
                       </optgroup>
                       <optgroup label="Receitas">
                        {incomeCategories.map(c => <option key={c} value={c}>{c}</option>)}
                       </optgroup>
                       <option value="__NEW__" className="font-bold text-primary">➕ Nova Categoria...</option>
                    </select>
                  </td>
                  <td className={`px-6 py-3 text-right font-medium ${t.type === 'INCOME' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {t.type === 'INCOME' ? '+' : '-'} {t.amount.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button 
                      onClick={() => onDelete(t.id)}
                      className="text-gray-400 hover:text-rose-500 transition-colors p-1"
                      title="Apagar transação"
                    >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                     </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTransactions.length === 0 && (
            <div className="p-8 text-center text-gray-400">
              Nenhuma transação encontrada.
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TransactionList;