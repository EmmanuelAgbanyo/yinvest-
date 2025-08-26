
import React from 'react';
import type { Investor } from '../types';
import Card from './common/Card';
import Avatar from './common/Avatar';

interface InvestorSelectionModalProps {
    investors: Investor[];
    onSelect: (investor: Investor) => void;
    onClose: () => void;
}

// Obscure email for privacy: alex.t@example.com -> a****.t@example.com
const obscureEmail = (email: string) => {
    const [user, domain] = email.split('@');
    if (!user || !domain || user.length < 2) return email;
    return `${user[0]}****${user.slice(-1)}@${domain}`;
};

const InvestorSelectionModal: React.FC<InvestorSelectionModalProps> = ({ investors, onSelect, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4 fade-in">
            <Card className="w-full max-w-lg transform transition-all" style={{ animation: 'fadeInUp 0.3s ease-out forwards' }}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Select Your Profile</h3>
                    <button onClick={onClose} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">&times;</button>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-6">We found multiple profiles matching your search. Please select the correct one to continue.</p>
                <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                    {investors.map(investor => (
                        <button
                            key={investor.id}
                            onClick={() => onSelect(investor)}
                            className="w-full text-left flex items-center p-4 rounded-lg bg-gray-100 dark:bg-gray-700/50 hover:bg-blue-100 dark:hover:bg-blue-500/20 hover:ring-2 hover:ring-blue-500 transition-all duration-200"
                        >
                            <Avatar name={investor.name} sizeClass="medium" />
                            <div className="ml-4">
                                <p className="font-bold text-gray-900 dark:text-white">{investor.name}</p>
                                {investor.email && <p className="text-sm text-gray-500 dark:text-gray-400">{obscureEmail(investor.email)}</p>}
                            </div>
                        </button>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default InvestorSelectionModal;