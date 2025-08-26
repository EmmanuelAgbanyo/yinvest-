
import React, { useState, useMemo, useCallback, FormEvent } from 'react';
import Card from '../common/Card';
import Spinner from '../common/Spinner';
import { getSpendingAnalysis } from '../../services/geminiService';
import type { Investor, FinancialData, Transaction, SpendingAnalysisResult } from '../../types';
import PlusIcon from '../icons/PlusIcon';
import TrashIcon from '../icons/TrashIcon';
import LightbulbIcon from '../icons/LightbulbIcon';

interface IncomeExpenseTrackerProps {
    investor: Investor;
    financialData: FinancialData;
    onAddTransaction: (investorId: string, transaction: Transaction) => Promise<void>;
    onDeleteTransaction: (investorId: string, transactionId: string) => Promise<void>;
}

const StatCard: React.FC<{ title: string; amount: number; color: string; }> = ({ title, amount, color }) => (
    <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg">
        <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h4>
        <p className={`text-2xl font-bold ${color}`}>
            GH₵{amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
    </div>
);

const initialNewTransactionState = {
    description: '',
    amount: '',
    type: 'Expense' as 'Income' | 'Expense',
    date: new Date().toISOString().split('T')[0],
};

const IncomeExpenseTracker: React.FC<IncomeExpenseTrackerProps> = ({
    investor,
    financialData,
    onAddTransaction,
    onDeleteTransaction
}) => {
    const [showAddForm, setShowAddForm] = useState(false);
    const [newTransaction, setNewTransaction] = useState(initialNewTransactionState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [analysis, setAnalysis] = useState<SpendingAnalysisResult | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState('');

    const transactions = useMemo(() => financialData.transactions || [], [financialData]);

    const monthlyStats = useMemo(() => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        const relevantTransactions = transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate >= startOfMonth && tDate <= endOfMonth;
        });

        const income = relevantTransactions
            .filter(t => t.type === 'Income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expense = relevantTransactions
            .filter(t => t.type === 'Expense')
            .reduce((sum, t) => sum + t.amount, 0);

        return {
            income,
            expense,
            net: income - expense,
            monthName: now.toLocaleString('default', { month: 'long' }),
            transactions: relevantTransactions
        };
    }, [transactions]);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewTransaction(prev => ({ ...prev, [name]: value }));
    };

    const handleAddTransaction = async (e: FormEvent) => {
        e.preventDefault();
        if (!newTransaction.description || !newTransaction.amount) return;

        setIsSubmitting(true);
        const transaction: Transaction = {
            id: `txn-${Date.now()}`,
            ...newTransaction,
            amount: parseFloat(newTransaction.amount),
        };

        try {
            await onAddTransaction(investor.id, transaction);
            setNewTransaction(initialNewTransactionState);
            setShowAddForm(false);
        } catch (error) {
            console.error("Failed to add transaction:", error);
            alert("Error: Could not add transaction.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGetAnalysis = useCallback(async () => {
        if (transactions.length === 0) {
            setAnalysisError("No transactions to analyze. Please add some first.");
            return;
        }
        setIsAnalyzing(true);
        setAnalysisError('');
        setAnalysis(null);
        try {
            const result = await getSpendingAnalysis(transactions);
            setAnalysis(result);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            setAnalysisError(message);
        } finally {
            setIsAnalyzing(false);
        }
    }, [transactions]);


    const incomePercentage = monthlyStats.income + monthlyStats.expense > 0 ? (monthlyStats.income / (monthlyStats.income + monthlyStats.expense)) * 100 : 0;

    return (
        <Card>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Income & Expense Tracker</h3>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center justify-center gap-2 mt-2 sm:mt-0 px-4 py-2 bg-blue-600/90 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-blue-500"
                >
                    <PlusIcon />
                    <span>{showAddForm ? 'Cancel' : 'Add Transaction'}</span>
                </button>
            </div>

            {showAddForm && (
                <form onSubmit={handleAddTransaction} className="p-4 my-4 bg-gray-100 dark:bg-gray-900/50 rounded-lg space-y-4 fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                         <input type="text" name="description" value={newTransaction.description} onChange={handleFormChange} placeholder="Description (e.g., Salary)" required className="lg:col-span-2 w-full bg-white dark:bg-gray-700 rounded p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"/>
                         <input type="number" name="amount" value={newTransaction.amount} onChange={handleFormChange} placeholder="Amount" required className="w-full bg-white dark:bg-gray-700 rounded p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"/>
                         <select name="type" value={newTransaction.type} onChange={handleFormChange} className="w-full bg-white dark:bg-gray-700 rounded p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500">
                            <option value="Expense">Expense</option>
                            <option value="Income">Income</option>
                         </select>
                         <input type="date" name="date" value={newTransaction.date} onChange={handleFormChange} required className="w-full bg-white dark:bg-gray-700 rounded p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                    <button type="submit" disabled={isSubmitting} className="w-full md:w-auto px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50">
                        {isSubmitting ? 'Saving...' : 'Save Transaction'}
                    </button>
                </form>
            )}

            <div className="space-y-4">
                <p className="font-semibold text-gray-600 dark:text-gray-300">This Month's Summary ({monthlyStats.monthName})</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard title="Total Income" amount={monthlyStats.income} color="text-green-500" />
                    <StatCard title="Total Expenses" amount={monthlyStats.expense} color="text-red-500" />
                    <StatCard title="Net Cash Flow" amount={monthlyStats.net} color={monthlyStats.net >= 0 ? 'text-green-500' : 'text-red-500'} />
                </div>
                <div className="w-full bg-red-200 dark:bg-red-500/30 rounded-full h-4 flex overflow-hidden">
                    <div className="bg-green-400 dark:bg-green-500 h-4" style={{ width: `${incomePercentage}%` }}></div>
                </div>
            </div>

            <div className="mt-6">
                <h4 className="font-semibold text-gray-600 dark:text-gray-300 mb-2">Recent Transactions ({monthlyStats.monthName})</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {monthlyStats.transactions.length > 0 ? monthlyStats.transactions.map(tx => (
                        <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/60 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/60">
                           <div className="flex items-center gap-3">
                                <span className={`flex-shrink-0 w-2 h-10 rounded-full ${tx.type === 'Income' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">{tx.description}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(tx.date).toLocaleDateString()}</p>
                                </div>
                           </div>
                           <div className="flex items-center gap-3">
                                <p className={`font-semibold ${tx.type === 'Income' ? 'text-green-500' : 'text-red-500'}`}>
                                    {tx.type === 'Income' ? '+' : '-'}GH₵{tx.amount.toLocaleString()}
                                </p>
                                <button onClick={() => onDeleteTransaction(investor.id, tx.id)} className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-full hover:bg-red-500/10">
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                           </div>
                        </div>
                    )) : <p className="text-center text-gray-500 dark:text-gray-400 py-4">No transactions this month.</p>}
                </div>
            </div>
            
             <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6">
                 <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">AI Spending Analysis</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Get AI-powered insights on your spending habits.</p>
                    </div>
                     <button
                        onClick={handleGetAnalysis}
                        disabled={isAnalyzing}
                        className="w-full md:w-auto bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg hover:shadow-purple-500/30"
                    >
                        {isAnalyzing ? <Spinner /> : <LightbulbIcon />}
                        <span>{analysis ? 'Regenerate Analysis' : 'Analyze Spending'}</span>
                    </button>
                </div>
                <div className="mt-4">
                    {isAnalyzing && <div className="flex justify-center items-center h-full py-10"><Spinner /></div>}
                    {analysisError && <p className="text-red-400 text-center">{analysisError}</p>}
                    {analysis && (
                        <div className="space-y-4 p-4 bg-blue-50 dark:bg-gray-800/50 rounded-lg fade-in">
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 text-blue-500 dark:text-blue-400"><LightbulbIcon /></div>
                                <div>
                                    <h5 className="font-semibold text-gray-800 dark:text-white">AI Summary</h5>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">{analysis.summary}</p>
                                </div>
                            </div>
                             <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 text-blue-500 dark:text-blue-400">👀</div>
                                <div>
                                    <h5 className="font-semibold text-gray-800 dark:text-white">Key Observation</h5>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">{analysis.keyObservation}</p>
                                </div>
                            </div>
                             <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 text-blue-500 dark:text-blue-400">💡</div>
                                <div>
                                    <h5 className="font-semibold text-gray-800 dark:text-white">Suggestion</h5>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">{analysis.suggestion}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

        </Card>
    );
};

export default IncomeExpenseTracker;
