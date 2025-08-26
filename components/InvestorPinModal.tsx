
import React, { useState } from 'react';
import type { Investor } from '../types';
import Card from './common/Card';
import Avatar from './common/Avatar';
import PinInput from './common/PinInput';
import Spinner from './common/Spinner';

interface InvestorPinModalProps {
    investor: Investor;
    onVerify: (pin: string) => Promise<boolean>;
    onClose: () => void;
    onBack: () => void;
}

const InvestorPinModal: React.FC<InvestorPinModalProps> = ({ investor, onVerify, onClose, onBack }) => {
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handlePinComplete = async (completedPin: string) => {
        setPin(completedPin);
        setError('');
        setIsLoading(true);
        const success = await onVerify(completedPin);
        if (!success) {
            setError('Incorrect PIN. Please try again.');
            setIsLoading(false);
        }
        // On success, parent component will handle closing the modal and redirecting
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4 fade-in">
            <Card className="w-full max-w-md transform transition-all" style={{ animation: 'fadeInUp 0.3s ease-out forwards' }}>
                <div className="relative mb-6 text-center">
                    <button onClick={onBack} className="absolute left-0 top-1/2 -translate-y-1/2 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                        &larr;
                    </button>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Enter Your PIN</h3>
                </div>

                <div className="flex flex-col items-center space-y-4 mb-8">
                    <Avatar name={investor.name} sizeClass="large" />
                    <div>
                        <p className="font-bold text-lg text-gray-900 dark:text-white">{investor.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Enter the 4-digit PIN for this account.</p>
                    </div>
                </div>

                <PinInput
                    length={4}
                    onComplete={handlePinComplete}
                    error={!!error}
                    disabled={isLoading}
                />

                <div className="h-16 flex items-center justify-center">
                    {isLoading && <Spinner />}
                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                </div>
                
                <button onClick={onClose} className="w-full text-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white mt-4">
                    Cancel Login
                </button>
            </Card>
        </div>
    );
};

export default InvestorPinModal;