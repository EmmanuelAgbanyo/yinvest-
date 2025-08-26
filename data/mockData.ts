

import type { Investor, FinancialData, Staff, AuditLog } from '../types';

export const MOCK_STAFF: Staff[] = [
    {
        id: 'staff-0',
        name: 'Super Admin',
        email: 'super.admin@y-invest.com',
        role: 'Super Admin',
        joinDate: '2021-01-01',
        permissions: {
            canManageInvestors: true,
            canViewPlatformInsights: true,
            canManageStaff: true,
        }
    },
    {
        id: 'staff-1',
        name: 'Admin User',
        email: 'admin@y-invest.com',
        role: 'Admin',
        joinDate: '2022-01-01',
        permissions: {
            canManageInvestors: true,
            canViewPlatformInsights: true,
            canManageStaff: true,
        }
    },
    {
        id: 'staff-2',
        name: 'Casey Shaw',
        email: 'casey.s@y-invest.com',
        role: 'Staff',
        joinDate: '2023-08-12',
        permissions: {
            canManageInvestors: true,
            canViewPlatformInsights: false,
            canManageStaff: false,
        }
    }
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
    {
        id: 'log-1',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        actorId: 'staff-1',
        actorName: 'Admin User',
        action: 'UPDATE_STAFF_PERMISSIONS',
        details: "Updated permissions for Casey Shaw. Granted 'Manage Investors'."
    },
    {
        id: 'log-2',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        actorId: 'staff-2',
        actorName: 'Casey Shaw',
        action: 'CREATE_INVESTOR',
        details: "Created new investor 'Benjamin Carter'."
    },
    {
        id: 'log-3',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        actorId: 'staff-0',
        actorName: 'Super Admin',
        action: 'UPDATE_STAFF_ROLE',
        details: "Updated role for 'Admin User' to Admin."
    }
];

export const MOCK_INVESTORS: Investor[] = [
    { id: 'user-1', name: 'Alex Thompson', email: 'alex.t@example.com', joinDate: '2023-01-15', pin: '1234' },
    { id: 'user-2', name: 'Samantha Rivera', email: 'sam.r@example.com', joinDate: '2022-11-20', pin: '5678' },
    { id: 'user-3', name: 'Benjamin Carter', email: 'ben.c@example.com', joinDate: '2023-05-10', pin: '4321' },
    { id: 'user-4', name: 'Alex Johnson', email: 'alex.j@example.com', joinDate: '2023-02-22', pin: '1122' },
];

export const MOCK_FINANCIAL_DATA: Record<string, FinancialData> = {
    'user-1': {
        investorName: 'Alex Thompson',
        investmentGoal: 1000000,
        holdingsHistory: [
            { date: 'Jan 23', value: 450000 },
            { date: 'Mar 23', value: 480000 },
            { date: 'Jun 23', value: 510000 },
            { date: 'Sep 23', value: 530000 },
            { date: 'Dec 23', value: 580000 },
            { date: 'Mar 24', value: 620000 },
        ],
        transactions: [
            { id: 't1', date: '2024-07-15', description: 'Salary Deposit', amount: 7500, type: 'Income' },
            { id: 't2', date: '2024-07-12', description: 'Stock Purchase - AAPL', amount: 2000, type: 'Expense' },
            { id: 't3', date: '2024-07-05', description: 'Mortgage Payment', amount: 2200, type: 'Expense' },
            { id: 't4', date: '2024-06-30', description: 'Dividend Income', amount: 350, type: 'Income' },
        ]
    },
    'user-2': {
        investorName: 'Samantha Rivera',
        investmentGoal: 2000000,
        holdingsHistory: [
            { date: 'Jan 23', value: 1200000 },
            { date: 'Mar 23', value: 1250000 },
            { date: 'Jun 23', value: 1350000 },
            { date: 'Sep 23', value: 1300000 },
            { date: 'Dec 23', value: 1400000 },
            { date: 'Mar 24', value: 1550000 },
        ],
        transactions: [
            { id: 't5', date: '2024-07-18', description: 'Rental Income', amount: 3000, type: 'Income' },
            { id: 't6', date: '2024-07-10', description: 'Bond Coupon Payment', amount: 1500, type: 'Income' },
            { id: 't7', date: '2024-07-01', description: 'Property Tax', amount: 4000, type: 'Expense' },
        ]
    },
    'user-3': {
        investorName: 'Benjamin Carter',
        investmentGoal: 500000,
        holdingsHistory: [
            { date: 'Jan 23', value: 180000 },
            { date: 'Mar 23', value: 195000 },
            { date: 'Jun 23', value: 220000 },
            { date: 'Sep 23', value: 210000 },
            { date: 'Dec 23', value: 250000 },
            { date: 'Mar 24', value: 285000 },
        ],
        transactions: [
            { id: 't8', date: '2024-07-20', description: 'Project Freelance Payment', amount: 5000, type: 'Income' },
            { id: 't9', date: '2024-07-15', description: 'Crypto Purchase - ETH', amount: 3000, type: 'Expense' },
            { id: 't10', date: '2024-07-02', description: 'Software Subscription', amount: 150, type: 'Expense' },
        ]
    },
    'user-4': {
        investorName: 'Alex Johnson',
        investmentGoal: 750000,
        holdingsHistory: [
            { date: 'Mar 23', value: 300000 },
            { date: 'Jun 23', value: 320000 },
            { date: 'Sep 23', value: 350000 },
            { date: 'Dec 23', value: 380000 },
            { date: 'Mar 24', value: 410000 },
        ],
        transactions: [
            { id: 't11', date: '2024-07-10', description: 'Consulting Fee', amount: 6000, type: 'Income' },
            { id: 't12', date: '2024-07-01', description: 'ETF Purchase - VOO', amount: 2500, type: 'Expense' },
        ]
    }
};