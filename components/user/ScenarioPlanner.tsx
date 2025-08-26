
import React, { useState, useCallback } from 'react';
import Card from '../common/Card';
import Spinner from '../common/Spinner';
import { getWhatIfAnalysis } from '../../services/geminiService';
import type { FinancialData, WhatIfAnalysisResult } from '../../types';
import SparklesIcon from '../icons/SparklesIcon';
import CheckIcon from '../icons/CheckIcon';
import WarningIcon from '../icons/WarningIcon';


interface ScenarioPlannerProps {
    financialData: FinancialData;
}

const ScenarioPlanner: React.FC<ScenarioPlannerProps> = ({ financialData }) => {
    const [analysis, setAnalysis] = useState<WhatIfAnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [query, setQuery] = useState('');

    const suggestionQueries = [
        "Invest an extra GHS 500 per month",
        "Make a one-time lump sum investment of GHS 10,000",
        "What if the market has a 10% downturn next quarter?",
        "Pause my investments for the next 6 months"
    ];

    const handleRunAnalysis = useCallback(async (currentQuery: string) => {
        if (!currentQuery.trim()) return;
        setIsLoading(true);
        setError('');
        setAnalysis(null);
        try {
            const result = await getWhatIfAnalysis(currentQuery, financialData);
            setAnalysis(result);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, [financialData]);

    const handleSuggestionClick = (suggestion: string) => {
        setQuery(suggestion);
        handleRunAnalysis(suggestion);
    }

    return (
        <Card>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">AI Scenario Planner</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Explore potential futures for your investment portfolio.</p>
            
            <div className="mt-4">
                <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g., What if I invest an extra GHS 500 per month?"
                    className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    disabled={isLoading}
                />
                 <div className="mt-2 flex flex-wrap gap-2">
                    {suggestionQueries.map(suggestion => (
                        <button 
                            key={suggestion}
                            onClick={() => handleSuggestionClick(suggestion)}
                            disabled={isLoading}
                            className="text-xs px-2.5 py-1.5 bg-gray-200 dark:bg-gray-600/50 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-full transition-colors disabled:opacity-50"
                        >
                            {suggestion}
                        </button>
                    ))}
                </div>
            </div>
           
            <div className="mt-4">
                <button
                    onClick={() => handleRunAnalysis(query)}
                    disabled={isLoading || !query.trim()}
                    className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg hover:shadow-indigo-500/30"
                >
                    {isLoading ? <Spinner /> : <SparklesIcon />}
                    <span>{isLoading ? 'Analyzing...' : 'Run Scenario'}</span>
                </button>
            </div>

            <div className="mt-6">
                {isLoading && (
                    <div className="text-center p-8">
                        <Spinner />
                        <p className="mt-2 text-gray-500 dark:text-gray-400">AI is analyzing your scenario...</p>
                    </div>
                )}
                {error && <p className="text-red-400 text-center">{error}</p>}
                {analysis && (
                    <div className="space-y-6 bg-gray-100 dark:bg-gray-800/50 p-6 rounded-xl" style={{animation: 'fadeInUp 0.5s ease-out forwards'}}>
                         <div>
                            <div className="flex items-center gap-3">
                                <SparklesIcon className="text-purple-500 dark:text-purple-400" />
                                <h4 className="text-lg font-bold text-gray-900 dark:text-white">{analysis.scenarioTitle}</h4>
                            </div>
                            <p className="mt-2 text-gray-700 dark:text-gray-300">{analysis.projectedImpact}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h5 className="font-semibold text-green-600 dark:text-green-400 mb-2">Potential Positives</h5>
                                <ul className="space-y-2">
                                    {analysis.positivePoints.map((point, i) => (
                                        <li key={i} className="flex items-start gap-2.5">
                                            <CheckIcon className="flex-shrink-0 mt-1" />
                                            <span className="text-gray-600 dark:text-gray-300 text-sm">{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h5 className="font-semibold text-yellow-600 dark:text-yellow-400 mb-2">Risks & Considerations</h5>
                                 <ul className="space-y-2">
                                    {analysis.risksToConsider.map((point, i) => (
                                        <li key={i} className="flex items-start gap-2.5">
                                            <WarningIcon className="flex-shrink-0 mt-1" />
                                            <span className="text-gray-600 dark:text-gray-300 text-sm">{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <p className="text-xs text-center text-gray-400 dark:text-gray-500 pt-4 border-t border-gray-200 dark:border-gray-700">This is an AI-generated analysis and does not constitute financial advice. Projections are estimates.</p>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default ScenarioPlanner;
