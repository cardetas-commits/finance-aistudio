import React, { useState, useCallback } from 'react';
import { Transaction, DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from './types';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import ChatInterface from './components/ChatInterface';
import { UploadIcon, MoonIcon, SunIcon, ListIcon, ChartIcon, ChatIcon } from './components/Icons';
import { parseDocumentWithGemini } from './services/geminiService';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'list' | 'chat'>('dashboard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // State for dynamic categories
  const [expenseCategories, setExpenseCategories] = useState<string[]>(DEFAULT_EXPENSE_CATEGORIES);
  const [incomeCategories, setIncomeCategories] = useState<string[]>(DEFAULT_INCOME_CATEGORIES);

  // Toggle Dark Mode
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Handle File Upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Data = e.target?.result as string;
        const content = base64Data.split(',')[1];
        
        // Pass current categories to the service so AI knows about them (including new ones)
        const currentCategories = { EXPENSE: expenseCategories, INCOME: incomeCategories };
        
        const extractedTransactions = await parseDocumentWithGemini(content, file.type, currentCategories);
        setTransactions(prev => [...prev, ...extractedTransactions]);
        setActiveTab('dashboard');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert("Falha ao processar ficheiro. Por favor tente um PDF ou CSV válido.");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const updateCategory = useCallback((id: string, newCategory: string) => {
    setTransactions(prev => prev.map(t => 
      t.id === id ? { ...t, category: newCategory } : t
    ));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleAddCategory = useCallback((type: 'INCOME' | 'EXPENSE', newCategory: string) => {
    if (type === 'INCOME') {
      if (!incomeCategories.includes(newCategory)) {
        setIncomeCategories(prev => [...prev, newCategory]);
      }
    } else {
      if (!expenseCategories.includes(newCategory)) {
        setExpenseCategories(prev => [...prev, newCategory]);
      }
    }
  }, [incomeCategories, expenseCategories]);

  const handleDeleteCategory = useCallback((type: 'INCOME' | 'EXPENSE', category: string) => {
    if (type === 'INCOME') {
      setIncomeCategories(prev => prev.filter(c => c !== category));
    } else {
      setExpenseCategories(prev => prev.filter(c => c !== category));
    }
  }, []);

  const handleMoveCategory = useCallback((type: 'INCOME' | 'EXPENSE', category: string, direction: 'UP' | 'DOWN') => {
    const setter = type === 'INCOME' ? setIncomeCategories : setExpenseCategories;
    setter(prev => {
      const index = prev.indexOf(category);
      if (index === -1) return prev;
      
      const newCategories = [...prev];
      if (direction === 'UP' && index > 0) {
        [newCategories[index], newCategories[index - 1]] = [newCategories[index - 1], newCategories[index]];
      } else if (direction === 'DOWN' && index < newCategories.length - 1) {
        [newCategories[index], newCategories[index + 1]] = [newCategories[index + 1], newCategories[index]];
      }
      return newCategories;
    });
  }, []);

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-300 ${isDarkMode ? 'dark' : ''}`}>
      
      {/* Sidebar / Mobile Nav */}
      <aside className="bg-white dark:bg-slate-800 w-full md:w-20 lg:w-64 border-r border-gray-200 dark:border-slate-700 flex-shrink-0 flex md:flex-col justify-between p-4 sticky top-0 md:h-screen z-50">
        <div className="flex md:flex-col items-center gap-4">
          <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30">
            <span className="text-white font-bold text-xl">F</span>
          </div>
          <span className="hidden lg:block font-bold text-lg dark:text-white tracking-tight">FinanceAI</span>
        </div>

        <nav className="flex md:flex-col gap-2 md:gap-4 md:mt-8 fixed md:static bottom-0 left-0 w-full md:w-auto bg-white dark:bg-slate-800 p-4 md:p-0 border-t md:border-t-0 border-gray-200 dark:border-slate-700 justify-around z-50">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700'}`}
          >
            <ChartIcon />
            <span className="hidden lg:block font-medium">Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'list' ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700'}`}
          >
            <ListIcon />
            <span className="hidden lg:block font-medium">Transações</span>
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'chat' ? 'bg-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700'}`}
          >
            <ChatIcon />
            <span className="hidden lg:block font-medium">Assistente IA</span>
          </button>
        </nav>

        <div className="hidden md:flex flex-col gap-4">
          <button 
            onClick={toggleTheme}
            className="p-3 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
          >
             {isDarkMode ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen pb-24 md:pb-8">
        <header className="flex justify-between items-center mb-8">
          <div>
             <h1 className="text-2xl font-bold dark:text-white">
               {activeTab === 'dashboard' && 'Visão Geral'}
               {activeTab === 'list' && 'Histórico de Transações'}
               {activeTab === 'chat' && 'Assistente Financeiro'}
             </h1>
             <p className="text-gray-500 dark:text-gray-400 text-sm">Bem-vindo de volta</p>
          </div>

          <div className="flex gap-4 items-center">
            {/* Theme toggle mobile */}
            <button 
              onClick={toggleTheme}
              className="md:hidden p-2 rounded-lg bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-300"
            >
               {isDarkMode ? <SunIcon /> : <MoonIcon />}
            </button>

            {/* Upload Button */}
            <label className={`cursor-pointer group relative flex items-center gap-2 px-5 py-2.5 bg-secondary text-white rounded-xl shadow-lg shadow-secondary/20 hover:shadow-secondary/40 hover:-translate-y-0.5 transition-all active:scale-95 overflow-hidden ${isProcessing ? 'opacity-70 pointer-events-none' : ''}`}>
               <input 
                 type="file" 
                 accept=".csv, .pdf"
                 onChange={handleFileUpload}
                 className="hidden"
                 disabled={isProcessing}
               />
               {isProcessing ? (
                 <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
               ) : (
                 <UploadIcon />
               )}
               <span className="font-medium text-sm">
                 {isProcessing ? 'A processar...' : 'Carregar Extrato'}
               </span>
               <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            </label>
          </div>
        </header>

        {/* Content Views */}
        <div className="max-w-7xl mx-auto">
          {activeTab === 'dashboard' && (
             <Dashboard transactions={transactions} />
          )}

          {activeTab === 'list' && (
             <TransactionList 
                transactions={transactions} 
                onUpdateCategory={updateCategory}
                onDelete={deleteTransaction}
                onAddCategory={handleAddCategory}
                onDeleteCategory={handleDeleteCategory}
                onMoveCategory={handleMoveCategory}
                expenseCategories={expenseCategories}
                incomeCategories={incomeCategories}
             />
          )}

          {activeTab === 'chat' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                   <ChatInterface transactions={transactions} />
                </div>
                <div className="bg-indigo-900 text-white p-6 rounded-xl relative overflow-hidden hidden lg:block">
                    <div className="relative z-10">
                      <h3 className="font-bold text-lg mb-2">Dicas Pro</h3>
                      <ul className="space-y-4 text-sm text-indigo-100">
                        <li>• Pergunte "Qual foi a minha maior despesa?" para encontrar anomalias.</li>
                        <li>• Pergunte "Quanto gastei em alimentação vs transporte?" para comparações.</li>
                        <li>• Pergunte "Qual a minha taxa de poupança?" para verificar a saúde financeira.</li>
                      </ul>
                    </div>
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500 rounded-full blur-3xl opacity-50"></div>
                </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;