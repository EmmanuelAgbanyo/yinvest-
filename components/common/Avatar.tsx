
import React from 'react';

const getInitials = (name: string): string => {
    if (!name) return '?';
    const words = name.trim().split(/\s+/);
    if (words.length === 1 && words[0].length > 0) {
        return words[0].charAt(0).toUpperCase();
    }
    if (words.length > 1) {
        return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
    }
    return name.charAt(0).toUpperCase() || '?';
};


// Generate a color from the name string to have consistent colors for the same user.
const nameToColor = (name: string): string => {
    if (!name) return 'bg-gray-500';
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
        hash = hash & hash;
    }
    const colors = [
        'bg-red-500', 'bg-orange-500', 'bg-amber-500', 
        'bg-lime-500', 'bg-green-500', 'bg-emerald-500', 'bg-teal-500',
        'bg-cyan-500', 'bg-sky-500', 'bg-blue-500', 'bg-indigo-500',
        'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500',
        'bg-rose-500'
    ];
    return colors[Math.abs(hash) % colors.length];
};

interface AvatarProps {
    name: string;
    className?: string;
    sizeClass?: 'small' | 'medium' | 'large';
}

const Avatar: React.FC<AvatarProps> = ({ name, className = '', sizeClass = 'medium' }) => {
    const initials = getInitials(name);
    const colorClass = nameToColor(name);

    const sizeStyles = {
        small: 'h-8 w-8 text-xs',
        medium: 'h-10 w-10 text-base',
        large: 'h-24 w-24 text-3xl border-4 border-white dark:border-gray-800',
    };

    return (
        <div 
            className={`
                ${sizeStyles[sizeClass]}
                ${colorClass}
                flex-shrink-0 rounded-full flex items-center justify-center font-bold text-white shadow-md
                ${className}
            `}
            aria-label={`${name}'s profile avatar`}
        >
            <span title={name}>{initials}</span>
        </div>
    );
};

export default Avatar;