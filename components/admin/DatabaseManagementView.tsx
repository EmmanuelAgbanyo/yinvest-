
import React, { useState, useEffect, useCallback } from 'react';
import Card from '../common/Card';
import Spinner from '../common/Spinner';
import * as db from '../../services/databaseService';
import type { DatabaseStats } from '../../types';

const StatCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <Card className="flex items-center p-4 space-x-4 bg-gray-50 dark:bg-gray-800/50">
        <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-full">{icon}</div>
        <div>
            <h4 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</h4>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
    </Card>
);

const DatabaseManagementView: React.FC = () => {
    const [stats, setStats] = useState<DatabaseStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const [isResetting, setIsResetting] = useState(false);

    const fetchStats = useCallback(async () => {
        setIsLoading(true);
        const fetchedStats = await db.getDatabaseStats();
        setStats(fetchedStats);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const data = await db.exportAllData();
            const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
                JSON.stringify(data, null, 2)
            )}`;
            const link = document.createElement("a");
            link.href = jsonString;
            link.download = `y-invest-backup-${new Date().toISOString()}.json`;
            link.click();
        } catch (error) {
            console.error("Failed to export data", error);
            alert("An error occurred during export. Please check the console.");
        } finally {
            setIsExporting(false);
        }
    };
    
    const handleReset = async () => {
        const confirmation = prompt('This is a destructive action that cannot be undone. You will be logged out. To confirm, type "RESET" in the box below.');
        if (confirmation === 'RESET') {
            setIsResetting(true);
            try {
                await db.resetDatabase();
                alert("Database has been reset. The application will now reload.");
                window.location.reload();
            } catch (error) {
                 console.error("Failed to reset database", error);
                 alert("An error occurred during reset. Please check the console.");
                 setIsResetting(false);
            }
        } else {
            alert("Reset cancelled. Incorrect confirmation text.");
        }
    };

    const formatTimestamp = (isoString: string | null) => {
        if (!isoString) return 'N/A';
        const date = new Date(isoString);
        return date.toLocaleString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric',
            hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
        });
    };

    if (isLoading) {
        return <div className="flex justify-center py-10"><Spinner /></div>;
    }

    return (
        <div className="space-y-6 fade-in">
            <Card>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Database Status</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Overview of the application's persisted data.</p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <StatCard title="Investors" value={stats?.investorCount ?? 0} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>} />
                    <StatCard title="Staff" value={stats?.staffCount ?? 0} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4z" /></svg>} />
                    <StatCard title="Audit Logs" value={stats?.logCount ?? 0} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>} />
                </div>
                 <div className="mt-4 text-center text-sm text-gray-400 dark:text-gray-500">
                    Last Updated: {formatTimestamp(stats?.lastUpdated ?? null)}
                </div>
            </Card>
            
            <Card>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Data Management</h3>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">Export Data</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-3">Download a complete backup of all application data as a single JSON file.</p>
                        <button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {isExporting ? <Spinner /> : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}
                            <span>{isExporting ? 'Exporting...' : 'Export Backup'}</span>
                        </button>
                    </div>
                    <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10">
                        <h4 className="font-semibold text-red-700 dark:text-red-300">Reset Database</h4>
                        <p className="text-sm text-red-600 dark:text-red-400/80 mt-1 mb-3">Permanently delete all data and restore the application to its original state. This action cannot be undone.</p>
                        <button
                            onClick={handleReset}
                            disabled={isResetting}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-500/10 focus:ring-red-500 disabled:opacity-50"
                        >
                             {isResetting ? <Spinner /> : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
                            <span>{isResetting ? 'Resetting...' : 'Reset Database'}</span>
                        </button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default DatabaseManagementView;