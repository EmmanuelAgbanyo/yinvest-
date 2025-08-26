import React from 'react';

const TrophyIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9a7.5 7.5 0 100-15h9a7.5 7.5 0 100 15zM8.25 9.75h7.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15.75h.008v.008H12v-.008z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 21.75h4.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75v3" />
  </svg>
);
export default TrophyIcon;
