
import React from 'react';
import Card from '../common/Card';
import type { Transaction } from '../../types';

interface TransactionHistoryProps {
    transactions: Transaction[];
}

const TransactionHistory: React.FC<TransactionHistoryProps> = ({ transactions }) => {
    return (
        <Card className="h-full">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Recent Transactions</h3>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                    <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-100/50 dark:bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-4 py-3">Date</th>
                            <th scope="col" className="px-4 py-3">Description</th>
                            <th scope="col" className="px-4 py-3 text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map(tx => (
                            <tr key={tx.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/30 transition-colors">
                                <td className="px-4 py-3">{tx.date}</td>
                                <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{tx.description}</td>
                                <td className={`px-4 py-3 text-right font-semibold ${tx.type === 'Income' ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                                    {tx.type === 'Income' ? '+' : '-'}${tx.amount.toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

export default TransactionHistory;