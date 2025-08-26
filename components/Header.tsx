
import React from 'react';
import type { Investor, Staff } from '../types';
import ThemeToggle from './common/ThemeToggle';

type View = 'homepage' | 'login' | 'investor' | 'admin';

interface HeaderProps {
    view: View;
    loggedInStaff: Staff | null;
    activeInvestor: Investor | null;
    onLogout: () => void;
    onReturnHome: () => void;
    onGoToLogin: () => void;
}

const Header: React.FC<HeaderProps> = ({ view, loggedInStaff, activeInvestor, onLogout, onReturnHome, onGoToLogin }) => {
    
    let statusText: string | null = null;
    let mainAction: React.ReactNode = null;

    switch (view) {
        case 'admin':
            if (loggedInStaff) {
                statusText = loggedInStaff.role.includes('Admin') ? 'Admin Dashboard' : 'Staff Dashboard';
                mainAction = (
                    <button
                        onClick={onLogout}
                        className="px-4 py-2 text-sm font-semibold bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg text-gray-800 dark:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-blue-500"
                    >
                        Logout
                    </button>
                );
            }
            break;
        case 'investor':
             if (activeInvestor) {
                statusText = `Welcome, ${activeInvestor.name.split(' ')[0]}`;
                 mainAction = (
                    <button
                        onClick={onReturnHome}
                        className="px-4 py-2 text-sm font-semibold bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg text-gray-800 dark:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-blue-500"
                    >
                        &larr; Back to Home
                    </button>
                );
            }
            break;
        case 'homepage':
        case 'login':
             mainAction = (
                <button
                    onClick={onGoToLogin}
                    className="px-4 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-blue-500"
                >
                    Admin Login
                </button>
            );
            break;
    }
    
    return (
        <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-3">
                        <svg className="h-8 w-8 text-blue-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M4 20V14.5C4 13.4391 4.42143 12.4217 5.17157 11.6716C5.92171 10.9214 6.93913 10.5 8 10.5H16C17.0609 10.5 18.0783 10.9214 18.8284 11.6716C19.5786 12.4217 20 13.4391 20 14.5V20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M12 15V4M12 4L9 7M12 4L15 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Y-Invest</span>
                    </div>
                    <div className="flex items-center space-x-2 sm:space-x-4">
                       {statusText && <span className="text-gray-600 dark:text-gray-300 hidden sm:block font-medium">{statusText}</span>}
                       {mainAction}
                       <ThemeToggle />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;