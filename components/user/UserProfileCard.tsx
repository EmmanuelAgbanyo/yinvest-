import React, { useState, useEffect } from 'react';
import Card from '../common/Card';
import type { Investor, FinancialData } from '../../types';
import Avatar from '../common/Avatar';
import EditIcon from '../icons/EditIcon';
import CheckIcon from '../icons/CheckIcon';
import CloseIcon from '../icons/CloseIcon';
import Spinner from '../common/Spinner';

interface UserProfileCardProps {
    investor: Investor;
    financialData: FinancialData;
    className?: string;
    onUpdateGoal: (goal: number) => Promise<void>;
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({ investor, financialData, className, onUpdateGoal }) => {
    const holdings = (financialData.holdingsHistory && financialData.holdingsHistory.length > 0)
        ? financialData.holdingsHistory[financialData.holdingsHistory.length - 1].value
        : 0;
    
    const goal = financialData.investmentGoal || 0;
    const progressPercentage = goal > 0 ? Math.min((holdings / goal) * 100, 100) : 0;

    const [isEditing, setIsEditing] = useState(false);
    const [newGoal, setNewGoal] = useState(goal > 0 ? goal.toString() : '');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!isEditing) {
            setNewGoal(goal > 0 ? goal.toString() : '');
        }
    }, [goal, isEditing]);

    const handleSave = async () => {
        const goalValue = parseInt(newGoal, 10);
        if (isNaN(goalValue) || goalValue < 0) {
            alert("Please enter a valid, positive number for your goal.");
            return;
        }
        setIsSaving(true);
        try {
            await onUpdateGoal(goalValue);
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to save goal", error);
            alert("There was an error saving your goal. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setNewGoal(goal > 0 ? goal.toString() : '');
    };
    
    const goalSuggestions = [50000, 100000, 250000, 1000000];

    return (
        <Card className={className}>
            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                <Avatar name={investor.name} sizeClass="large" />
                <div className="flex-1 text-center sm:text-left">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{investor.name}</h2>
                    <p className="text-gray-500 dark:text-gray-400">Financial Overview</p>
                </div>
                <div className="text-center sm:text-right">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Holdings</p>
                    <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                        GH₵{holdings.toLocaleString()}
                    </p>
                </div>
            </div>
            
            <div className="mt-6">
                {isEditing ? (
                    <div className="p-4 bg-gray-100 dark:bg-gray-900/50 rounded-lg space-y-3 transition-all duration-300">
                        <label htmlFor="goal-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            What's your target investment amount?
                        </label>
                        <div className="flex items-center gap-2">
                            <span className="text-gray-500 dark:text-gray-400 font-semibold pl-2">GH₵</span>
                            <input 
                                id="goal-input"
                                type="number"
                                value={newGoal}
                                onChange={(e) => setNewGoal(e.target.value)}
                                placeholder="e.g. 1000000"
                                className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md p-2 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                autoFocus
                            />
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                            {goalSuggestions.map(suggestion => (
                                <button 
                                    key={suggestion}
                                    onClick={() => setNewGoal(suggestion.toString())}
                                    className="text-xs px-2.5 py-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-full transition-colors"
                                >
                                    {suggestion.toLocaleString()}
                                </button>
                            ))}
                        </div>
                        <div className="flex justify-end items-center gap-3 pt-2">
                             <button onClick={handleCancel} disabled={isSaving} className="font-semibold text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors">Cancel</button>
                            <button onClick={handleSave} disabled={isSaving || !newGoal} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2">
                                {isSaving ? <Spinner /> : 'Save Goal'}
                            </button>
                        </div>
                    </div>
                ) : goal > 0 ? (
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Investment Goal</span>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-gray-900 dark:text-white">GH₵{goal.toLocaleString()}</span>
                                <button 
                                    onClick={() => setIsEditing(true)} 
                                    className="p-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                    aria-label="Edit goal"
                                >
                                    <EditIcon className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                            <div 
                                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full" 
                                style={{ width: `${progressPercentage}%` }}
                            ></div>
                        </div>
                        <p className="text-right text-sm text-gray-500 dark:text-gray-400 mt-1">{progressPercentage.toFixed(1)}% towards goal</p>
                    </div>
                ) : (
                    <div className="text-center py-4 px-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                        <h4 className="text-lg font-semibold text-gray-800 dark:text-white">Start Your Journey</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Set an investment goal to track your progress.</p>
                        <button 
                            onClick={() => setIsEditing(true)}
                            className="mt-4 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
                        >
                            Set a Goal
                        </button>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default UserProfileCard;
