
import React, { useState, useMemo, useCallback } from 'react';
import type { Investor, FinancialData, PlatformAnalysisResult } from '../../types';
import Card from '../common/Card';
import Spinner from '../common/Spinner';
import { getPlatformAnalysis } from '../../services/geminiService';

interface AdminInsightsProps {
    investors: Investor[];
    financialData: Record<string, FinancialData>;
}

const analysisIcons: Record<keyof PlatformAnalysisResult, React.ReactNode> = {
    executiveSummary: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500 dark:text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    investorEngagement: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500 dark:text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
    growthOpportunities: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500 dark:text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
    potentialRisks: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500 dark:text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
};


const AdminInsights: React.FC<AdminInsightsProps> = ({ investors, financialData }) => {
    const [analysis, setAnalysis] = useState<PlatformAnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const platformKPIs = useMemo(() => {
        const goalCounts: Record<string, number> = {};
        let investorsWithGoals = 0;
        
        Object.values(financialData).forEach(data => {
            if (data.investmentGoal && data.investmentGoal > 0) {
                investorsWithGoals++;
                const goal = data.investmentGoal.toString();
                goalCounts[goal] = (goalCounts[goal] || 0) + 1;
            }
        });

        const mostCommonGoal = Object.keys(goalCounts).reduce((a, b) => goalCounts[a] > goalCounts[b] ? a : b, '0');

        return {
            mostCommonGoal: parseFloat(mostCommonGoal),
            investorsWithGoals,
            totalInvestors: investors.length,
        };
    }, [investors, financialData]);

    const handleGenerateReport = useCallback(async () => {
        setIsLoading(true);
        setError('');
        setAnalysis(null);
        try {
            const result = await getPlatformAnalysis(investors, financialData);
            setAnalysis(result);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, [investors, financialData]);

    const kpiData = [
        { title: "Most Common Goal", value: `GH₵${platformKPIs.mostCommonGoal.toLocaleString()}`, icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-yellow-500 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 4v12l-4-2-4 2V4M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>, bgColor: "bg-yellow-100 dark:bg-yellow-500/20" },
        { title: "Investors with Goals", value: `${platformKPIs.investorsWithGoals} / ${platformKPIs.totalInvestors}`, icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-teal-500 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>, bgColor: "bg-teal-100 dark:bg-teal-500/20" },
    ];


    return (
         <div className="space-y-6 fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {kpiData.map((kpi, index) => (
                    <Card key={index} className="flex items-center p-6 space-x-4 dark:bg-gradient-to-br dark:from-gray-800 dark:to-gray-800/50">
                        <div className={`${kpi.bgColor} p-3 rounded-full`}>{kpi.icon}</div>
                        <div>
                            <h4 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{kpi.title}</h4>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white">{kpi.value}</p>
                        </div>
                    </Card>
                ))}
            </div>

            <Card>
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">AI Business Intelligence Report</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Get a strategic overview of platform health and investor trends.</p>
                    </div>
                     <button
                        onClick={handleGenerateReport}
                        disabled={isLoading}
                        className="w-full md:w-auto bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg hover:shadow-purple-500/30"
                    >
                        {isLoading ? <Spinner /> : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                <span>{analysis ? 'Regenerate Report' : 'Generate Platform Report'}</span>
                            </>
                        )}
                    </button>
                </div>
                <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6 transition-colors">
                    {isLoading && <div className="flex justify-center items-center h-full py-10"><Spinner /></div>}
                    {error && <p className="text-red-400 text-center">{error}</p>}
                    {analysis && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {(Object.keys(analysis) as Array<keyof PlatformAnalysisResult>).map(key => (
                                <div key={key} className="flex items-start space-x-4 p-4 bg-gray-100 dark:bg-gray-800/50 rounded-lg transition-colors">
                                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                        {analysisIcons[key]}
                                    </div>
                                    <div>
                                        <h4 className="text-md font-bold text-gray-900 dark:text-white capitalize">{key.replace(/([A-Z])/g, ' $1')}</h4>
                                        <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">{analysis[key]}</p>
                                    </div>
                                </div>
                             ))}
                        </div>
                    )}
                     {!isLoading && !analysis && !error && (
                        <div className="text-center text-gray-500 dark:text-gray-400 py-10">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2 text-gray-400 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                            <p>Click the button to generate your AI-powered business intelligence report.</p>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
}

export default AdminInsights;