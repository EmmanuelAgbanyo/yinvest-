import React, { useState, useCallback } from 'react';
import Card from '../common/Card';
import Spinner from '../common/Spinner';
import { getFinancialAnalysis } from '../../services/geminiService';
import type { FinancialData, AnalysisResult } from '../../types';

interface AiAnalysisProps {
    financialData: FinancialData;
}

const analysisIcons: Record<keyof AnalysisResult, React.ReactNode> = {
    summary: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500 dark:text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    strength: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500 dark:text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
    risk: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500 dark:text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
    conclusion: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-500 dark:text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l-3 3m6 0l-3 3m-3 12l-3 3m6 0l-3 3M12 2a10 10 0 110 20 10 10 0 010-20z" /></svg>,
};


const AiAnalysis: React.FC<AiAnalysisProps> = ({ financialData }) => {
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGetAnalysis = useCallback(async () => {
        setIsLoading(true);
        setError('');
        setAnalysis(null);
        try {
            const result = await getFinancialAnalysis(financialData);
            setAnalysis(result);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, [financialData]);

    return (
        <Card className="h-full flex flex-col">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">AI Financial Insights</h3>
             <div className="flex-grow mt-4">
                {isLoading && <div className="flex justify-center items-center h-full"><Spinner /></div>}
                {error && <p className="text-red-400 text-center">{error}</p>}
                {analysis && (
                    <div className="space-y-4">
                        {(Object.keys(analysis) as Array<keyof AnalysisResult>).map(key => (
                            <div key={key} className="flex items-start space-x-3 p-3 bg-gray-100 dark:bg-gray-800/50 rounded-lg transition-colors">
                                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                    {analysisIcons[key]}
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white capitalize">{key}</h4>
                                    <p className="text-gray-600 dark:text-gray-300 text-sm">{analysis[key]}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                {!isLoading && !analysis && !error && (
                    <div className="text-center text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center h-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        <p className="px-4">Click the button below to generate an AI-powered analysis of this portfolio.</p>
                    </div>
                )}
             </div>
             <div className="mt-6">
                <button
                    onClick={handleGetAnalysis}
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg hover:shadow-purple-500/30"
                >
                    {isLoading ? (
                        <Spinner />
                    ) : (
                       <>
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                         </svg>
                         <span>{analysis ? 'Regenerate Analysis' : 'Generate AI Analysis'}</span>
                       </>
                    )}
                </button>
             </div>
        </Card>
    );
};

export default AiAnalysis;