import React, { useMemo } from 'react';
import Card from '../common/Card';
import type { Investor, FinancialData } from '../../types';
import Avatar from '../common/Avatar';
import TrophyIcon from '../icons/TrophyIcon';

interface LeaderboardProps {
    currentInvestorId: string;
    allInvestors: Investor[];
    allFinancialData: Record<string, FinancialData>;
}

interface LeaderboardEntry {
    id: string;
    name: string;
    growth: number;
    rank: number;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ currentInvestorId, allInvestors, allFinancialData }) => {

    const rankedInvestors = useMemo(() => {
        const entries: Omit<LeaderboardEntry, 'rank'>[] = [];

        for (const investor of allInvestors) {
            const data = allFinancialData[investor.id];
            if (!data || !data.holdingsHistory || data.holdingsHistory.length < 2) {
                continue;
            }

            const startValue = data.holdingsHistory[0].value;
            const endValue = data.holdingsHistory[data.holdingsHistory.length - 1].value;

            if (startValue <= 0) {
                continue;
            }

            const growth = ((endValue - startValue) / startValue) * 100;
            
            const nameParts = investor.name.split(' ');
            const anonymizedName = nameParts.length > 1 
                ? `${nameParts[0]} ${nameParts[nameParts.length - 1].charAt(0)}.`
                : investor.name;

            entries.push({
                id: investor.id,
                name: anonymizedName,
                growth,
            });
        }

        return entries
            .sort((a, b) => b.growth - a.growth)
            .map((entry, index) => ({
                ...entry,
                rank: index + 1,
            }));
    }, [allInvestors, allFinancialData]);

    const currentUserRankInfo = rankedInvestors.find(r => r.id === currentInvestorId);
    const top5 = rankedInvestors.slice(0, 5);
    const isCurrentUserInTop5 = top5.some(r => r.id === currentInvestorId);

    const getRankColor = (rank: number) => {
        if (rank === 1) return 'text-yellow-400';
        if (rank === 2) return 'text-gray-400';
        if (rank === 3) return 'text-amber-500'; // Bronze color
        return 'text-gray-500 dark:text-gray-400';
    };

    return (
        <Card className="h-full flex flex-col">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Growth Leaderboard</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Top performers by portfolio growth.</p>
            
            <div className="mt-4 flex-grow space-y-3">
                {top5.length > 0 ? top5.map(investor => (
                    <div 
                        key={investor.id}
                        className={`p-3 rounded-lg flex items-center justify-between transition-all duration-200 ${
                            investor.id === currentInvestorId ? 'bg-blue-100 dark:bg-blue-500/20 ring-2 ring-blue-500' : 'bg-gray-100 dark:bg-gray-800/50'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center font-bold text-lg ${getRankColor(investor.rank)}`}>
                                {investor.rank <= 3 ? <TrophyIcon /> : `#${investor.rank}`}
                            </div>
                            <Avatar name={investor.name} sizeClass="medium" />
                            <div>
                                <p className="font-bold text-gray-900 dark:text-white text-sm">{investor.name}</p>
                            </div>
                        </div>
                        <p className={`font-bold text-lg ${investor.growth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {investor.growth >= 0 ? '+' : ''}{investor.growth.toFixed(1)}%
                        </p>
                    </div>
                )) : (
                    <div className="h-full flex items-center justify-center text-center text-gray-500 dark:text-gray-400">
                        <p>Not enough data to generate a leaderboard yet.</p>
                    </div>
                )}
            </div>

            {!isCurrentUserInTop5 && currentUserRankInfo && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                     <div className="p-3 rounded-lg flex items-center justify-between bg-blue-100 dark:bg-blue-500/20 ring-2 ring-blue-500">
                        <div className="flex items-center gap-3">
                             <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center font-bold text-lg text-gray-500 dark:text-gray-400`}>
                                #{currentUserRankInfo.rank}
                            </div>
                            <Avatar name={currentUserRankInfo.name} sizeClass="medium" />
                            <div>
                                <p className="font-bold text-gray-900 dark:text-white text-sm">Your Rank</p>
                            </div>
                        </div>
                        <p className={`font-bold text-lg ${currentUserRankInfo.growth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {currentUserRankInfo.growth >= 0 ? '+' : ''}{currentUserRankInfo.growth.toFixed(1)}%
                        </p>
                    </div>
                </div>
            )}
        </Card>
    );
};

export default Leaderboard;
