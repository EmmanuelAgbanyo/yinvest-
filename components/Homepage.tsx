
import React, { useState, FormEvent } from 'react';
import Card from './common/Card';

interface HomepageProps {
    onSearchInvestors: (query: string) => Promise<boolean>;
}

const Homepage: React.FC<HomepageProps> = ({ onSearchInvestors }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleInvestorFormSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        const success = await onSearchInvestors(searchQuery);
        if (!success) {
            setError('Investor not found. Please check your details and try again.');
        }
        // On success, the parent component handles showing the selection/PIN modal.
        setIsLoading(false);
    };

    return (
        <div className="fade-in space-y-12">
            <div className="text-center py-16">
                <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                    Intelligent Investing,
                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">
                        Simplified.
                    </span>
                </h1>
                <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-gray-600 dark:text-gray-300">
                    Welcome to Y-Invest Tracker. Access your personal financial dashboard or manage the platform as an administrator.
                </p>
            </div>

            <div className="max-w-xl mx-auto">
                <Card className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                    <form onSubmit={handleInvestorFormSubmit} className="space-y-6">
                        <div className="text-center">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Access Your Investor Dashboard</h2>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Enter your name, email, or ID to view your personalized financial overview.</p>
                        </div>

                        <div className='space-y-4'>
                            <div>
                                <label htmlFor="investor-search" className="sr-only">Name, email, or ID</label>
                                <input
                                    id="investor-search"
                                    name="search"
                                    type="text"
                                    autoComplete="off"
                                    required
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md p-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g., Alex Thompson, alex.t@example.com, or user-1"
                                />
                            </div>
                        </div>
                        
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-md p-3 text-center">
                                {error}
                            </div>
                        )}

                        <div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 dark:focus:ring-offset-gray-800 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isLoading ? 'Searching...' : 'Find My Profile'}
                            </button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default Homepage;
