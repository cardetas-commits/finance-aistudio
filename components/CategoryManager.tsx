import React, { useState } from 'react';
import { XIcon, PlusIcon, TrashIcon, ChevronUpIcon, ChevronDownIcon } from './Icons';

interface CategoryManagerProps {
  isOpen: boolean;
  onClose: () => void;
  expenseCategories: string[];
  incomeCategories: string[];
  onAddCategory: (type: 'INCOME' | 'EXPENSE', name: string) => void;
  onDeleteCategory: (type: 'INCOME' | 'EXPENSE', name: string) => void;
  onMoveCategory?: (type: 'INCOME' | 'EXPENSE', category: string, direction: 'UP' | 'DOWN') => void;
  initialTab?: 'EXPENSE' | 'INCOME';
}

const CategoryManager: React.FC<CategoryManagerProps> = ({
  isOpen,
  onClose,
  expenseCategories,
  incomeCategories,
  onAddCategory,
  onDeleteCategory,
  onMoveCategory,
  initialTab = 'EXPENSE'
}) => {
  const [activeTab, setActiveTab] = useState<'EXPENSE' | 'INCOME'>(initialTab);
  const [newCategory, setNewCategory] = useState('');

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategory.trim()) {
      onAddCategory(activeTab, newCategory.trim());
      setNewCategory('');
    }
  };

  const categories = activeTab === 'EXPENSE' ? expenseCategories : incomeCategories;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>
      
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative z-10 animate-fade-in">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 dark:border-slate-700">
          <h3 className="font-semibold text-lg dark:text-white">Gerir Categorias</h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 transition-colors"
          >
            <XIcon />
          </button>
        </div>

        <div className="flex border-b border-gray-100 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('EXPENSE')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'EXPENSE' 
                ? 'text-rose-500 border-b-2 border-rose-500 bg-rose-50 dark:bg-rose-900/20' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            Despesas
          </button>
          <button
            onClick={() => setActiveTab('INCOME')}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'INCOME' 
                ? 'text-emerald-500 border-b-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            Receitas
          </button>
        </div>

        <div className="p-4 h-80 overflow-y-auto bg-gray-50 dark:bg-slate-900/50">
          <div className="space-y-2">
            {categories.map((cat, index) => (
              <div 
                key={cat} 
                className="flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-100 dark:border-slate-700 group"
              >
                <span className="text-sm dark:text-gray-200">{cat}</span>
                <div className="flex items-center gap-1">
                  {onMoveCategory && (
                    <div className="flex flex-col mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onMoveCategory(activeTab, cat, 'UP')}
                        disabled={index === 0}
                        className="p-0.5 text-gray-400 hover:text-primary disabled:opacity-30 disabled:hover:text-gray-400"
                        title="Mover para cima"
                      >
                        <ChevronUpIcon />
                      </button>
                      <button
                        onClick={() => onMoveCategory(activeTab, cat, 'DOWN')}
                        disabled={index === categories.length - 1}
                        className="p-0.5 text-gray-400 hover:text-primary disabled:opacity-30 disabled:hover:text-gray-400"
                        title="Mover para baixo"
                      >
                        <ChevronDownIcon />
                      </button>
                    </div>
                  )}
                  <button
                    onClick={() => {
                      if (window.confirm(`Tem a certeza que deseja apagar a categoria "${cat}"?`)) {
                        onDeleteCategory(activeTab, cat);
                      }
                    }}
                    className="text-gray-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all p-1"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
            {categories.length === 0 && (
               <p className="text-center text-gray-400 text-sm py-4">Nenhuma categoria encontrada.</p>
            )}
          </div>
        </div>

        <form onSubmit={handleAdd} className="p-4 border-t border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800">
          <div className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder={`Nova categoria de ${activeTab === 'EXPENSE' ? 'despesa' : 'receita'}...`}
              className="flex-1 px-4 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              type="submit"
              disabled={!newCategory.trim()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <PlusIcon />
              <span className="hidden sm:inline">Adicionar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryManager;