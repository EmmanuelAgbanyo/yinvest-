
import React from 'react';
import type { Investor, FinancialData, Staff } from '../../types';
import Avatar from '../common/Avatar';

interface InvestorTableProps {
    investors: Investor[];
    financialData: Record<string, FinancialData>;
    onEdit: (investor: Investor) => void;
    onDelete: (investorId: string) => void;
}

const InvestorTable: React.FC<InvestorTableProps> = ({ investors, financialData, onEdit, onDelete }) => {
    const getInvestorHoldings = (investorId: string): number => {
        const data = financialData[investorId];
        if (!data || !data.holdingsHistory || data.holdingsHistory.length === 0) return 0;
        return data.holdingsHistory[data.holdingsHistory.length - 1].value;
    };

    const getGoalProgress = (investorId: string) => {
        const data = financialData[investorId];
        if (!data || !data.investmentGoal || data.investmentGoal === 0) {
            return { percentage: 0, hasGoal: false };
        }
        const holdings = getInvestorHoldings(investorId);
        const percentage = Math.min((holdings / data.investmentGoal) * 100, 100);
        return { percentage, hasGoal: true };
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-100 dark:bg-gray-700/50">
                    <tr>
                        <th scope="col" className="px-6 py-3">Investor</th>
                        <th scope="col" className="px-6 py-3">Total Holdings</th>
                        <th scope="col" className="px-6 py-3">Goal Progress</th>
                        <th scope="col" className="px-6 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {investors.length > 0 ? (
                        investors.map(investor => {
                            const progress = getGoalProgress(investor.id);
                            return (
                            <tr key={investor.id} className="border-b border-gray-200 dark:border-gray-700 last:border-b-0 hover:bg-gray-100 dark:hover:bg-gray-700/30 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                        <Avatar name={investor.name} sizeClass="medium" />
                                        <div>
                                            <div className="font-bold text-gray-900 dark:text-white">{investor.name}</div>
                                            {investor.email && <div className="text-sm text-gray-500 dark:text-gray-400">{investor.email}</div>}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-mono text-gray-900 dark:text-white">GH₵{getInvestorHoldings(investor.id).toLocaleString()}</td>
                                <td className="px-6 py-4">
                                    {progress.hasGoal ? (
                                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5">
                                            <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full" style={{ width: `${progress.percentage}%` }}></div>
                                        </div>
                                    ) : (
                                        <span className="text-gray-500 dark:text-gray-500 italic">No goal set</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button onClick={() => onEdit(investor)} className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 transition-colors p-1">Edit</button>
                                    <button onClick={() => onDelete(investor.id)} className="font-medium text-red-600 dark:text-red-500 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1">Delete</button>
                                </td>
                            </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan={4} className="text-center py-8 text-gray-500">
                                No investors found. Try adjusting your search.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};


interface StaffTableProps {
    staff: Staff[];
    loggedInStaff: Staff;
    onEdit: (staffMember: Staff) => void;
    onDelete: (staffId: string) => void;
}

const StaffTable: React.FC<StaffTableProps> = ({ staff, loggedInStaff, onEdit, onDelete }) => {
    
    const PermissionPill: React.FC<{ granted: boolean, children: React.ReactNode }> = ({ granted, children }) => (
        <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${granted ? 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' : 'bg-gray-200 text-gray-700 dark:bg-gray-600/50 dark:text-gray-400'}`}>
            {children}
        </span>
    );

    const VerifiedBadge: React.FC = () => (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1.5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944a11.954 11.954 0 007.834 3.055A11.954 11.954 0 0010 18.056a11.954 11.954 0 00-7.834-13.057zM10 3.135A9.954 9.954 0 0116.53 5.45A9.954 9.954 0 0110 15.865A9.954 9.954 0 013.47 5.45A9.954 9.954 0 0110 3.135z" clipRule="evenodd" />
            <path d="M11 6a1 1 0 10-2 0v5a1 1 0 102 0V6zM10 14a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
    );

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-100 dark:bg-gray-700/50">
                    <tr>
                        <th scope="col" className="px-6 py-3">Staff Member</th>
                        <th scope="col" className="px-6 py-3">Role</th>
                        <th scope="col" className="px-6 py-3">Permissions</th>
                        <th scope="col" className="px-6 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {staff.map(member => {
                        const isSelf = member.id === loggedInStaff.id;
                        const isTargetSuperAdmin = member.role === 'Super Admin';
                        const isTargetAdmin = member.role === 'Admin';
                        
                        // An Admin cannot edit another Admin or a Super Admin.
                        // Only a Super Admin can edit other Admins (but not the Super Admin role itself).
                        const canEdit = loggedInStaff.role === 'Super Admin' ? !isTargetSuperAdmin : !isTargetAdmin && !isTargetSuperAdmin;
                        
                        // Cannot delete self. Cannot delete Super Admin.
                        // An Admin cannot delete another Admin.
                        const canDelete = !isSelf && !isTargetSuperAdmin && (loggedInStaff.role === 'Super Admin' ? true : !isTargetAdmin);

                        return (
                        <tr key={member.id} className="border-b border-gray-200 dark:border-gray-700 last:border-b-0 hover:bg-gray-100 dark:hover:bg-gray-700/30 transition-colors">
                            <td className="px-6 py-4">
                                <div className="flex items-center space-x-3">
                                    <Avatar name={member.name} sizeClass="medium" />
                                    <div>
                                        <div className="font-bold text-gray-900 dark:text-white flex items-center">
                                            {member.name}
                                            {member.role === 'Super Admin' && <VerifiedBadge />}
                                        </div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">{member.email}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 font-semibold leading-tight rounded-full text-xs ${
                                    member.role === 'Super Admin' 
                                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300' 
                                    : member.role === 'Admin' 
                                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300' 
                                    : 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300'
                                }`}>
                                    {member.role}
                                </span>
                            </td>
                             <td className="px-6 py-4">
                                <div className="flex flex-wrap gap-1.5">
                                    <PermissionPill granted={member.permissions.canManageInvestors}>Investors</PermissionPill>
                                    <PermissionPill granted={member.permissions.canViewPlatformInsights}>Insights</PermissionPill>
                                    <PermissionPill granted={member.permissions.canManageStaff}>Staff</PermissionPill>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-right space-x-2">
                                <button 
                                    onClick={() => onEdit(member)} 
                                    disabled={!canEdit}
                                    className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 transition-colors p-1 disabled:text-gray-400 dark:disabled:text-gray-500 disabled:cursor-not-allowed"
                                >
                                    Edit
                                </button>
                                <button 
                                    onClick={() => onDelete(member.id)} 
                                    disabled={!canDelete}
                                    className="font-medium text-red-600 dark:text-red-500 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1 disabled:text-gray-400 dark:disabled:text-gray-500 disabled:cursor-not-allowed"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    )})}
                </tbody>
            </table>
        </div>
    );
};


export default { InvestorTable, StaffTable };