
import React from 'react';

const LightbulbIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.311V21m-3.75-2.311V21m-3.75-7.478a5.983 5.983 0 01-1.49-1.497m1.49 1.497a5.983 5.983 0 01-1.497-1.49m0 0a5.982 5.982 0 01-1.497-1.497M9 9.75a3 3 0 116 0 3 3 0 01-6 0z" />
    </svg>
);

export default LightbulbIcon;
