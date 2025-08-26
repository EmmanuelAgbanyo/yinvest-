

export interface Permissions {
    canManageInvestors: boolean;
    canViewPlatformInsights: boolean;
    canManageStaff: boolean;
}

export interface Staff {
    id: string;
    name: string;
    email: string;
    role: 'Super Admin' | 'Admin' | 'Staff';
    joinDate: string;
    permissions: Permissions;
}

export interface Investor {
    id: string;
    name: string;
    email?: string;
    joinDate: string;
    pin: string; // 4-digit security code
}

export interface Asset {
    name: string;
    value: number;
    color: string;
}

export interface HoldingsDataPoint {
    date: string;
    value: number;
}

export interface Transaction {
    id: string;
    date: string;
    description: string;
    amount: number;
    type: 'Income' | 'Expense';
}

export interface FinancialData {
    investorName: string;
    holdingsHistory: HoldingsDataPoint[];
    transactions: Transaction[];
    investmentGoal?: number;
}

export interface AnalysisResult {
    summary: string;
    strength: string;
    risk: string;
    conclusion: string;
}

export interface WhatIfAnalysisResult {
    scenarioTitle: string;
    projectedImpact: string;
    positivePoints: string[];
    risksToConsider: string[];
}

export interface SpendingAnalysisResult {
    summary: string;
    keyObservation: string;
    suggestion: string;
}

export interface PlatformAnalysisResult {
    executiveSummary: string;
    investorEngagement: string;
    growthOpportunities: string;
    potentialRisks: string;
}

export interface AuditLog {
    id: string;
    timestamp: string;
    actorId: string;
    actorName: string;
    action: string;
    details: string;
}

export interface DatabaseStats {
    investorCount: number;
    staffCount: number;
    logCount: number;
    lastUpdated: string | null;
}

export interface DatabaseBackup {
    investors: Investor[];
    financialData: Record<string, FinancialData>;
    staff: Staff[];
    auditLogs: AuditLog[];
    exportedAt: string;
}

export interface ExtractedInvestor {
    name: string;
    email?: string;
    holdings: number;
}