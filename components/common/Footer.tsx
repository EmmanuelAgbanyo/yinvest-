import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="w-full text-center py-6 mt-12 border-t border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 transition-colors duration-300">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <p className="text-sm">
                    &copy; 2025 Y-Invest Tracker
                </p>
                <p className="text-sm mt-1">
                    Powered by Young Investors Network | Emmanuel Agbanyo
                </p>
            </div>
        </footer>
    );
};

export default Footer;
