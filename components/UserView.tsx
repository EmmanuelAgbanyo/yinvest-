import React, { useState, useCallback, useEffect } from 'react';
import type { Investor, FinancialData, HoldingsDataPoint, Transaction } from '../types';
import UserProfileCard from './user/UserProfileCard';
import HoldingsChart from './user/NetWorthChart';
import IncomeExpenseTracker from './user/IncomeExpenseTracker';
import ScenarioPlanner from './user/ScenarioPlanner';
import Leaderboard from './user/Leaderboard';
import Card from './common/Card';
import Spinner from './common/Spinner';
import CelebrationModal from './common/CelebrationModal';
import { getHoldingsForecast } from '../services/geminiService';
import confetti from 'canvas-confetti';


interface InvestorViewProps {
    investor: Investor;
    financialData: FinancialData;
    allInvestors: Investor[];
    allFinancialData: Record<string, FinancialData>;
    onAddTransaction: (investorId: string, transaction: Transaction) => Promise<void>;
    onDeleteTransaction: (investorId: string, transactionId: string) => Promise<void>;
    onUpdateFinancialData: (investorId: string, partialData: Partial<FinancialData>) => Promise<void>;
}

const InvestorView: React.FC<InvestorViewProps> = ({ 
    investor, 
    financialData, 
    allInvestors, 
    allFinancialData, 
    onAddTransaction, 
    onDeleteTransaction, 
    onUpdateFinancialData 
}) => {
    const [forecastData, setForecastData] = useState<HoldingsDataPoint[] | null>(null);
    const [isForecasting, setIsForecasting] = useState(false);
    const [forecastError, setForecastError] = useState('');
    const [celebrationMilestone, setCelebrationMilestone] = useState<number | null>(null);

    useEffect(() => {
        setForecastData(null);
        setForecastError('');
    }, [investor.id]);

    useEffect(() => {
        if (!financialData || !financialData.investmentGoal || financialData.investmentGoal <= 0) {
            return; // No goal set, no celebration
        }

        const holdings = (financialData.holdingsHistory && financialData.holdingsHistory.length > 0)
            ? financialData.holdingsHistory[financialData.holdingsHistory.length - 1].value
            : 0;
        
        const goal = financialData.investmentGoal;
        const progress = (holdings / goal) * 100;
        
        const milestones = [100, 90, 75, 50, 25];
        
        for (const milestone of milestones) {
            const storageKey = `celebrated_${investor.id}_${milestone}`;
            if (progress >= milestone && !localStorage.getItem(storageKey)) {
                // Found a new milestone to celebrate!
                setCelebrationMilestone(milestone);
                localStorage.setItem(storageKey, 'true');
                
                // Trigger confetti
                const duration = 3 * 1000;
                const animationEnd = Date.now() + duration;
                const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

                const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

                const interval: ReturnType<typeof setInterval> = setInterval(() => {
                  const timeLeft = animationEnd - Date.now();
                  if (timeLeft <= 0) return clearInterval(interval);
                  const particleCount = 50 * (timeLeft / duration);
                  confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
                  confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
                }, 250);

                break; // Celebrate only one milestone at a time
            }
        }
    }, [financialData, investor.id]);
    
    const handleGetForecast = useCallback(async () => {
        if (!financialData) return;
        setIsForecasting(true);
        setForecastError('');
        try {
            const result = await getHoldingsForecast(financialData.holdingsHistory || []);
            setForecastData(result);
        } catch(err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            setForecastError(message);
        } finally {
            setIsForecasting(false);
        }
    }, [financialData]);

    const handleUpdateGoal = useCallback(async (newGoal: number) => {
        await onUpdateFinancialData(investor.id, { investmentGoal: newGoal });
    }, [investor.id, onUpdateFinancialData]);


    if (!investor || !financialData) {
        return <p>Loading investor data...</p>;
    }

    return (
        <div className="space-y-6">
            {celebrationMilestone && (
                <CelebrationModal
                    milestone={celebrationMilestone}
                    goal={financialData.investmentGoal || 0}
                    onClose={() => setCelebrationMilestone(null)}
                />
            )}

            <UserProfileCard 
                investor={investor} 
                financialData={financialData} 
                className="fade-in"
                onUpdateGoal={handleUpdateGoal}
            />

            <Card className="lg:col-span-3 fade-in" style={{ animationDelay: '100ms' }}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 sm:mb-0">Holdings Growth</h3>
                     <button
                        onClick={handleGetForecast}
                        disabled={isForecasting}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600/90 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isForecasting ? (
                            <Spinner />
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3a2 2 0 00-2 2v1.132a3.001 3.001 0 00.938 2.121l4.062 4.062a3.001 3.001 0 004.243 0l4.062-4.062A3.001 3.001 0 0017 6.132V5a2 2 0 00-2-2H5zm10 12a2 2 0 10-4 0 2 2 0 004 0z" /></svg>
                                <span>Forecast Growth</span>
                            </>
                        )}
                    </button>
                </div>
                {forecastError && <p className="text-red-400 text-sm mb-2">{forecastError}</p>}
                <HoldingsChart data={financialData.holdingsHistory || []} forecastData={forecastData} />
            </Card>

            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                <div className="xl:col-span-3 fade-in" style={{ animationDelay: '200ms' }}>
                    <IncomeExpenseTracker
                        investor={investor}
                        financialData={financialData}
                        onAddTransaction={onAddTransaction}
                        onDeleteTransaction={onDeleteTransaction}
                    />
                </div>
                <div className="xl:col-span-2 fade-in" style={{ animationDelay: '300ms' }}>
                    <Leaderboard
                        currentInvestorId={investor.id}
                        allInvestors={allInvestors}
                        allFinancialData={allFinancialData}
                    />
                </div>
            </div>

            <div className="fade-in" style={{ animationDelay: '400ms' }}>
                <ScenarioPlanner financialData={financialData} />
            </div>
        </div>
    );
};

export default InvestorView;
