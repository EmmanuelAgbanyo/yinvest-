import React, { useState, useMemo } from 'react';
import type { Investor, FinancialData, Staff, AuditLog, ExtractedInvestor } from '../types';
import Card from './common/Card';
import InvestorEditModal from './admin/UserEditModal';
import StaffEditModal from './admin/StaffEditModal';
import AdminInsights from './admin/AdminInsights';
import StaffManagement from './admin/StaffManagement';
import AuditLogView from './admin/AuditLogView';
import DatabaseManagementView from './admin/DatabaseManagementView';
import InvestorImportModal from './admin/InvestorImportModal';


interface AdminViewProps {
    loggedInStaff: Staff;
    investors: Investor[];
    financialData: Record<string, FinancialData>;
    staff: Staff[];
    auditLogs: AuditLog[];
    onSaveInvestor: (investor: Investor, data: FinancialData) => void;
    onDeleteInvestor: (investorId: string) => void;
    onSaveStaff: (staffMember: Staff) => void;
    onDeleteStaff: (staffId: string) => void;
    onBatchSaveInvestors: (investorsToCreate: ExtractedInvestor[]) => Promise<void>;
}

type AdminTab = 'manageInvestors' | 'platformInsights' | 'staffManagement' | 'auditLog' | 'databaseManagement';

const AdminView: React.FC<AdminViewProps> = (props) => {
    const { loggedInStaff, investors, financialData, staff, auditLogs, onSaveInvestor, onDeleteInvestor, onSaveStaff, onDeleteStaff } = props;
    
    const [isInvestorModalOpen, setInvestorModalOpen] = useState(false);
    const [editingInvestor, setEditingInvestor] = useState<Investor | null>(null);
    const [investorSearchQuery, setInvestorSearchQuery] = useState('');
    
    const [isStaffModalOpen, setStaffModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

    const [isImportModalOpen, setImportModalOpen] = useState(false);

    const getDefaultTab = () => {
        if (loggedInStaff.permissions.canManageInvestors) return 'manageInvestors';
        if (loggedInStaff.permissions.canViewPlatformInsights) return 'platformInsights';
        if (loggedInStaff.permissions.canManageStaff) return 'staffManagement';
        if (loggedInStaff.role === 'Super Admin') return 'auditLog';
        return 'manageInvestors'; // Fallback
    };

    const [activeTab, setActiveTab] = useState<AdminTab>(getDefaultTab());

    const handleAddNewInvestor = () => {
        setEditingInvestor(null);
        setInvestorModalOpen(true);
    };

    const handleEditInvestor = (investor: Investor) => {
        setEditingInvestor(investor);
        setInvestorModalOpen(true);
    };

    const handleDeleteInvestorClick = (investorId: string) => {
        if (window.confirm('Are you sure you want to delete this investor and all their data? This action cannot be undone.')) {
            onDeleteInvestor(investorId);
        }
    };
    
    const handleSaveInvestor = (investor: Investor, data: FinancialData) => {
        onSaveInvestor(investor, data);
        setInvestorModalOpen(false);
    };

    const handleAddNewStaff = () => {
        setEditingStaff(null);
        setStaffModalOpen(true);
    };

    const handleEditStaff = (staffMember: Staff) => {
        setEditingStaff(staffMember);
        setStaffModalOpen(true);
    };

    const handleDeleteStaffClick = (staffId: string) => {
        if(staff.length <= 1) {
            alert("You cannot delete the last staff member.");
            return;
        }
        if (window.confirm('Are you sure you want to delete this staff member? This action cannot be undone.')) {
            onDeleteStaff(staffId);
        }
    };
    
    const handleSaveStaff = (staffMember: Staff) => {
        onSaveStaff(staffMember);
        setStaffModalOpen(false);
    };

    const getInvestorHoldings = (investorId: string): number => {
      const data = financialData[investorId];
      if (!data || !data.holdingsHistory || data.holdingsHistory.length === 0) return 0;
      return data.holdingsHistory[data.holdingsHistory.length - 1].value;
    };

    const dashboardStats = useMemo(() => {
        const totalInvestors = investors.length;
        const totalHoldings = investors.reduce((sum, investor) => sum + getInvestorHoldings(investor.id), 0);
        const averageHoldings = totalInvestors > 0 ? totalHoldings / totalInvestors : 0;
        return { totalInvestors, totalHoldings, averageHoldings };
    }, [investors, financialData]);

    const filteredInvestors = useMemo(() => {
        if (!investorSearchQuery) {
            return investors;
        }
        const lowercasedQuery = investorSearchQuery.toLowerCase();
        return investors.filter(investor =>
            investor.name.toLowerCase().includes(lowercasedQuery) ||
            investor.email.toLowerCase().includes(lowercasedQuery) ||
            investor.id.toLowerCase().includes(lowercasedQuery)
        );
    }, [investors, investorSearchQuery]);

    const TabButton: React.FC<{tabName: AdminTab, children: React.ReactNode, disabled?: boolean}> = ({ tabName, children, disabled }) => (
        <button
            onClick={() => !disabled && setActiveTab(tabName)}
            disabled={disabled}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tabName
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            {children}
        </button>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex items-center p-6 space-x-4 fade-in bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:to-gray-800/50">
                    <div className="bg-blue-100 dark:bg-blue-500/20 p-3 rounded-full">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    </div>
                     <div>
                        <h4 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Investors</h4>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">{dashboardStats.totalInvestors}</p>
                    </div>
                </Card>
                 <Card className="flex items-center p-6 space-x-4 fade-in bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:to-gray-800/50" style={{ animationDelay: '100ms' }}>
                    <div className="bg-green-100 dark:bg-green-500/20 p-3 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>
                    </div>
                    <div>
                        <h4 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Combined Holdings</h4>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">GH₵{dashboardStats.totalHoldings.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 })}</p>
                    </div>
                </Card>
                 <Card className="flex items-center p-6 space-x-4 fade-in bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:to-gray-800/50" style={{ animationDelay: '200ms' }}>
                    <div className="bg-purple-100 dark:bg-purple-500/20 p-3 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-500 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 13h2.5M18.5 13H21M6.5 6.5l-1-1M18.5 18.5l-1-1M12 21a9 9 0 100-18 9 9 0 000 18zM12 4v2m0 12v2m-8-6H2m12 0h2" /></svg>
                    </div>
                    <div>
                        <h4 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Average Holdings</h4>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">GH₵{dashboardStats.averageHoldings.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 })}</p>
                    </div>
                </Card>
            </div>

             <div className="bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl p-2 flex flex-wrap gap-2 items-center transition-colors">
                <TabButton tabName="manageInvestors" disabled={!loggedInStaff.permissions.canManageInvestors}>Manage Investors</TabButton>
                <TabButton tabName="platformInsights" disabled={!loggedInStaff.permissions.canViewPlatformInsights}>Platform Insights</TabButton>
                <TabButton tabName="staffManagement" disabled={!loggedInStaff.permissions.canManageStaff}>Staff Management</TabButton>
                {loggedInStaff.role === 'Super Admin' && (
                    <>
                        <TabButton tabName="auditLog">
                             <span className="flex items-center gap-1.5">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 11-2 0V4H6a1 1 0 11-2 0V4zm4 12a1 1 0 011-1h6a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                                Audit Log
                            </span>
                        </TabButton>
                        <TabButton tabName="databaseManagement">
                             <span className="flex items-center gap-1.5">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M3 12v3c0 1.657 3.134 3 7 3s7-1.343 7-3v-3c0 1.657-3.134 3-7 3s-7-1.343-7-3z" /><path d="M3 7v3c0 1.657 3.134 3 7 3s7-1.343 7-3V7c0 1.657-3.134 3-7 3S3 8.657 3 7z" /><path d="M17 5c0 1.657-3.134 3-7 3S3 6.657 3 5s3.134-3 7-3 7 1.343 7 3z" /></svg>
                                Database
                            </span>
                        </TabButton>
                    </>
                )}
            </div>

            {activeTab === 'manageInvestors' && loggedInStaff.permissions.canManageInvestors && (
                <Card className="fade-in" style={{ animationDelay: '300ms' }}>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Investor Administration</h3>
                         <div className="flex items-center gap-2">
                            <button 
                                onClick={() => setImportModalOpen(true)}
                                className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-gray-500"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
                                Import
                            </button>
                            <button 
                                onClick={handleAddNewInvestor}
                                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-blue-500"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                Add New Investor
                            </button>
                        </div>
                    </div>
                     <div className="mb-4">
                        <div className="relative w-full sm:max-w-md">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg className="h-5 w-5 text-gray-400 dark:text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                placeholder="Search by name, email, or ID..."
                                value={investorSearchQuery}
                                onChange={e => setInvestorSearchQuery(e.target.value)}
                                className="w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md py-2 pl-10 pr-4 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                    <StaffManagement.InvestorTable investors={filteredInvestors} financialData={financialData} onEdit={handleEditInvestor} onDelete={handleDeleteInvestorClick} />
                </Card>
            )}

            {activeTab === 'platformInsights' && loggedInStaff.permissions.canViewPlatformInsights && <AdminInsights investors={investors} financialData={financialData} />}
            
            {activeTab === 'staffManagement' && loggedInStaff.permissions.canManageStaff && (
                <Card className="fade-in" style={{ animationDelay: '300ms' }}>
                     <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Staff Administration</h3>
                        <button 
                            onClick={handleAddNewStaff}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 focus:ring-blue-500"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                            Add New Staff
                        </button>
                    </div>
                    <StaffManagement.StaffTable staff={staff} loggedInStaff={loggedInStaff} onEdit={handleEditStaff} onDelete={handleDeleteStaffClick} />
                </Card>
            )}

            {activeTab === 'auditLog' && loggedInStaff.role === 'Super Admin' && (
                <AuditLogView logs={auditLogs} />
            )}

            {activeTab === 'databaseManagement' && loggedInStaff.role === 'Super Admin' && (
                <DatabaseManagementView />
            )}

            {isInvestorModalOpen && (
                <InvestorEditModal 
                    investor={editingInvestor} 
                    financialData={editingInvestor ? financialData[editingInvestor.id] : undefined} 
                    onSave={handleSaveInvestor} 
                    onClose={() => setInvestorModalOpen(false)} 
                />
            )}
            
            {isImportModalOpen && (
                <InvestorImportModal
                    onImport={props.onBatchSaveInvestors}
                    onClose={() => setImportModalOpen(false)}
                />
            )}

            {isStaffModalOpen && loggedInStaff.permissions.canManageStaff && (
                <StaffEditModal
                    staffMember={editingStaff}
                    loggedInStaff={loggedInStaff}
                    onSave={handleSaveStaff}
                    onClose={() => setStaffModalOpen(false)}
                />
            )}
        </div>
    );
};

export default AdminView;
