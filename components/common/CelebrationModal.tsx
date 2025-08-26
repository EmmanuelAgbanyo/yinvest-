
import React, from 'react';
import Card from './Card';
import SparklesIcon from '../icons/SparklesIcon';

interface CelebrationModalProps {
    milestone: number;
    goal: number;
    onClose: () => void;
}

const CelebrationModal: React.FC<CelebrationModalProps> = ({ milestone, goal, onClose }) => {
    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4 fade-in"
            onClick={onClose}
        >
            <div 
                className="w-full max-w-md transform transition-all"
                style={{ animation: 'fadeInUp 0.4s cubic-bezier(0.25, 1, 0.5, 1) forwards' }}
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the card
            >
                <Card className="text-center p-8 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 dark:opacity-20">
                         {/* Decorative background sparkles */}
                        <SparklesIcon className="absolute -top-8 -left-8 w-32 h-32 text-purple-400" />
                        <SparklesIcon className="absolute -bottom-12 -right-4 w-32 h-32 text-blue-400" style={{animationDelay: '0.3s'}} />
                    </div>

                    <div className="relative z-10">
                        <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg mb-6">
                            <span className="text-white text-4xl font-bold">{milestone}%</span>
                        </div>

                        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">Congratulations!</h2>
                        <p className="mt-3 text-lg text-gray-600 dark:text-gray-300">
                            You've reached the <span className="font-bold text-gray-800 dark:text-white">{milestone}%</span> milestone of your
                            <br/>
                            <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">GH₵ {goal.toLocaleString()}</span> goal.
                        </p>
                        <p className="mt-2 text-md text-gray-500 dark:text-gray-400">Keep up the great work!</p>

                        <button
                            onClick={onClose}
                            className="mt-8 w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-300"
                        >
                            Continue
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default CelebrationModal;
