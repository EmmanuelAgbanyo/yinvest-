
import React, { useState, useEffect, FormEvent } from 'react';
import type { Investor, FinancialData, HoldingsDataPoint, Transaction } from '../../types';
import TrashIcon from '../icons/TrashIcon';
import PlusIcon from '../icons/PlusIcon';

interface InvestorEditModalProps {
    investor: Investor | null;
    financialData?: FinancialData;
    onSave: (investor: Investor, data: FinancialData) => void;
    onClose: () => void;
}

const initialFinancialData: FinancialData = {
    investorName: '',
    holdingsHistory: [],
    transactions: [],
    investmentGoal: 0,
};

const InvestorEditModal: React.FC<InvestorEditModalProps> = ({ investor, financialData, onSave, onClose }) => {
    const [formData, setFormData] = useState<Omit<Investor, 'id' | 'joinDate'>>({
        name: '',
        email: '',
        pin: '',
    });
    const [financialDataState, setFinancialDataState] = useState<FinancialData>(initialFinancialData);
    const [showPin, setShowPin] = useState(false);

    useEffect(() => {
        if (investor) { // Editing an existing investor
            setFormData({
                name: investor.name,
                email: investor.email || '',
                pin: investor.pin,
            });
            
            const baseFinancialData = financialData 
                ? JSON.parse(JSON.stringify(financialData)) 
                : { ...initialFinancialData, investorName: investor.name };
            
            baseFinancialData.holdingsHistory = baseFinancialData.holdingsHistory || [];
            baseFinancialData.transactions = baseFinancialData.transactions || [];
            
            setFinancialDataState(baseFinancialData);
    
        } else { // Creating a new investor
             const newPin = Math.floor(1000 + Math.random() * 9000).toString();
             setFormData({ name: '', email: '', pin: newPin });
             setFinancialDataState({ ...initialFinancialData, investorName: '', investmentGoal: 0 });
             setShowPin(true); // Show the new PIN by default
        }
    }, [investor, financialData]);
    
    const currentHoldings = financialDataState.holdingsHistory.length > 0 
    ? financialDataState.holdingsHistory[financialDataState.holdingsHistory.length - 1].value
    : 0;
    const goal = financialDataState.investmentGoal || 0;
    const progressPercentage = goal > 0 ? Math.min((currentHoldings / goal) * 100, 100) : 0;

    const handleUserChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'name') {
            setFinancialDataState(prev => ({...prev, investorName: value}));
        }
    };

    const handleDynamicChange = <T,>(
        list: keyof FinancialData,
        index: number,
        field: keyof T,
        value: any
    ) => {
        setFinancialDataState(prev => {
            const newList = [...(prev[list] as T[])];
            newList[index] = { ...newList[index], [field]: value };
            return { ...prev, [list]: newList };
        });
    };

    const handleAddItem = (list: keyof FinancialData) => {
        setFinancialDataState(prev => {
            let newItem: any;
            switch(list) {
                case 'holdingsHistory': newItem = { date: '', value: 0 }; break;
                case 'transactions': newItem = { id: `t${Date.now()}`, date: new Date().toISOString().split('T')[0], description: '', amount: 0, type: 'Expense' }; break;
                default: return prev;
            }
            return { ...prev, [list]: [...(prev[list] as any[]), newItem] };
        });
    };

    const handleRemoveItem = (list: keyof FinancialData, index: number) => {
        setFinancialDataState(prev => {
            const newList = [...(prev[list] as any[])];
            newList.splice(index, 1);
            return { ...prev, [list]: newList };
        });
    };
    
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const finalInvestor: Investor = {
            id: investor?.id || `user-${Date.now()}`,
            joinDate: investor?.joinDate || new Date().toISOString().split('T')[0],
            ...formData,
        };
        const finalFinancialData: FinancialData = {
            ...financialDataState,
            investorName: formData.name
        };
        onSave(finalInvestor, finalFinancialData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{investor ? 'Edit Investor' : 'Add New Investor'}</h3>
                    
                    <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800/50">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Investor Profile</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Full Name</label>
                                <input type="text" name="name" id="name" value={formData.name} onChange={handleUserChange} required className="w-full bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"/>
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Email (Optional)</label>
                                <input type="email" name="email" id="email" value={formData.email || ''} onChange={handleUserChange} className="w-full bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"/>
                            </div>
                            <div className="md:col-span-1">
                                <label htmlFor="pin" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Security PIN</label>
                                <div className="relative">
                                    <input 
                                        type={showPin ? 'text' : 'password'}
                                        name="pin" 
                                        id="pin" 
                                        value={formData.pin} 
                                        readOnly 
                                        className="w-full bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-2 text-gray-900 dark:text-white font-mono tracking-widest"
                                    />
                                    <button type="button" onClick={() => setShowPin(!showPin)} className="absolute inset-y-0 right-0 px-3 text-gray-500 dark:text-gray-400">
                                        {showPin ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </div>
                             <div className="md:col-span-1">
                                <label htmlFor="investmentGoal" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Investment Goal (GH₵)</label>
                                <input 
                                    type="number" 
                                    name="investmentGoal" 
                                    id="investmentGoal" 
                                    value={financialDataState.investmentGoal || ''} 
                                    onChange={(e) => setFinancialDataState(prev => ({ ...prev, investmentGoal: parseFloat(e.target.value) || 0 }))}
                                    placeholder="e.g., 1000000"
                                    className="w-full bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-2 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>
                        {goal > 0 && (
                            <div className="pt-2">
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Progress Towards Goal</label>
                                 <div className="w-full bg-gray-300 dark:bg-gray-600 rounded-full h-6 relative">
                                    <div 
                                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-6 rounded-full flex items-center justify-center text-white font-bold text-sm transition-all duration-500" 
                                        style={{ width: `${progressPercentage}%` }}
                                    >
                                       {progressPercentage > 15 && `${progressPercentage.toFixed(0)}%`}
                                    </div>
                                     {progressPercentage <= 15 && <span className="absolute left-3 inset-y-0 flex items-center text-white font-bold text-sm">{progressPercentage.toFixed(0)}%</span>}
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    <span>Current: GH₵{currentHoldings.toLocaleString()}</span>
                                    <span>Goal: GH₵{goal.toLocaleString()}</span>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <details open>
                        <summary className="text-xl font-bold text-gray-900 dark:text-white cursor-pointer py-2 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">Holdings History</summary>
                        <div className="pl-4 border-l-2 border-gray-200 dark:border-gray-700 space-y-2">
                            {financialDataState.holdingsHistory.map((item, index) => (
                                <div key={index} className="grid grid-cols-[1fr,1fr,auto] gap-2 items-center p-2 bg-gray-200/50 dark:bg-gray-700/50 rounded-md">
                                    <input type="text" placeholder="Date (e.g., Jan 24)" value={item.date} onChange={(e) => handleDynamicChange<HoldingsDataPoint>('holdingsHistory', index, 'date', e.target.value)} className="bg-white dark:bg-gray-600 rounded p-2 text-gray-900 dark:text-white"/>
                                    <input type="number" placeholder="Value" value={item.value} onChange={(e) => handleDynamicChange<HoldingsDataPoint>('holdingsHistory', index, 'value', parseFloat(e.target.value) || 0)} className="bg-white dark:bg-gray-600 rounded p-2 text-gray-900 dark:text-white"/>
                                    <button type="button" onClick={() => handleRemoveItem('holdingsHistory', index)} className="text-red-600 hover:text-red-500 dark:text-red-500 dark:hover:text-red-400 p-2 rounded-md hover:bg-red-500/10 transition-colors"><TrashIcon/></button>
                                </div>
                            ))}
                             <button type="button" onClick={() => handleAddItem('holdingsHistory')} className="mt-2 flex items-center text-sm bg-blue-100 dark:bg-blue-600/50 hover:bg-blue-200 dark:hover:bg-blue-600 text-blue-800 dark:text-white py-1 px-3 rounded-md transition-colors">
                                <PlusIcon className="mr-1" /> Add Data Point
                             </button>
                        </div>
                    </details>

                    <details>
                         <summary className="text-xl font-bold text-gray-900 dark:text-white cursor-pointer py-2 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">Transactions</summary>
                         <div className="pl-4 border-l-2 border-gray-200 dark:border-gray-700 space-y-2">
                            {financialDataState.transactions.map((item, index) => (
                                <div key={item.id} className="grid grid-cols-[auto,1fr,auto,auto,auto] gap-2 items-center p-2 bg-gray-200/50 dark:bg-gray-700/50 rounded-md">
                                    <input type="date" value={item.date.split('T')[0]} onChange={(e) => handleDynamicChange<Transaction>('transactions', index, 'date', e.target.value)} className="bg-white dark:bg-gray-600 rounded p-2 text-gray-900 dark:text-white"/>
                                    <input type="text" placeholder="Description" value={item.description} onChange={(e) => handleDynamicChange<Transaction>('transactions', index, 'description', e.target.value)} className="bg-white dark:bg-gray-600 rounded p-2 text-gray-900 dark:text-white"/>
                                    <input type="number" placeholder="Amount" value={item.amount} onChange={(e) => handleDynamicChange<Transaction>('transactions', index, 'amount', parseFloat(e.target.value) || 0)} className="bg-white dark:bg-gray-600 rounded p-2 text-gray-900 dark:text-white"/>
                                    <select value={item.type} onChange={(e) => handleDynamicChange<Transaction>('transactions', index, 'type', e.target.value as Transaction['type'])} className="bg-white dark:bg-gray-600 rounded p-2 text-gray-900 dark:text-white">
                                        <option value="Income">Income</option>
                                        <option value="Expense">Expense</option>
                                    </select>
                                    <button type="button" onClick={() => handleRemoveItem('transactions', index)} className="text-red-600 hover:text-red-500 dark:text-red-500 dark:hover:text-red-400 p-2 rounded-md hover:bg-red-500/10 transition-colors"><TrashIcon/></button>
                                </div>
                            ))}
                             <button type="button" onClick={() => handleAddItem('transactions')} className="mt-2 flex items-center text-sm bg-blue-100 dark:bg-blue-600/50 hover:bg-blue-200 dark:hover:bg-blue-600 text-blue-800 dark:text-white py-1 px-3 rounded-md transition-colors">
                                <PlusIcon className="mr-1" /> Add Transaction
                             </button>
                        </div>
                    </details>
                    
                    <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-lg text-gray-800 dark:text-white font-semibold transition-colors">Cancel</button>
                        <button type="submit" className="py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition-colors">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InvestorEditModal;
