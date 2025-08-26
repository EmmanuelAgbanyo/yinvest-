
import { db } from './firebase';
import type { Investor, FinancialData, Staff, AuditLog, DatabaseStats, DatabaseBackup, Transaction, ExtractedInvestor } from '../types';
import { MOCK_INVESTORS, MOCK_FINANCIAL_DATA, MOCK_STAFF, MOCK_AUDIT_LOGS } from '../data/mockData';

// Helper to convert array to Firebase object keyed by ID
const arrayToObject = (arr: any[] = [], keyField = 'id') => 
    arr.reduce((acc, item) => {
        if (item && item[keyField]) {
            acc[item[keyField]] = item;
        }
        return acc;
    }, {});

// Helper to convert Firebase object to array
const objectToArray = <T>(obj: any): T[] => (obj ? Object.values(obj) : []) as T[];

// --- Data Access & Mutation Functions ---

export const getInvestors = async (): Promise<Investor[]> => {
    const snapshot = await db.ref('/investors').get();
    return objectToArray<Investor>(snapshot.val());
};

export const getFinancialData = async (): Promise<Record<string, FinancialData>> => {
    const snapshot = await db.ref('/financial-data').get();
    return snapshot.val() || {};
};

export const getStaff = async (): Promise<Staff[]> => {
    const snapshot = await db.ref('/staff').get();
    return objectToArray<Staff>(snapshot.val());
};

export const getAuditLogs = async (): Promise<AuditLog[]> => {
    const snapshot = await db.ref('/audit-logs').get();
    const logs: AuditLog[] = objectToArray<AuditLog>(snapshot.val());
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const saveInvestor = async (investor: Investor, financials: FinancialData): Promise<void> => {
    const updates: Record<string, any> = {
        [`/investors/${investor.id}`]: investor,
        [`/financial-data/${investor.id}`]: financials,
        '/last-updated': new Date().toISOString(),
    };
    await db.ref().update(updates);
};

export const batchSaveInvestors = async (newInvestors: ExtractedInvestor[]): Promise<void> => {
    const updates: Record<string, any> = {};
    const now = new Date();
    const timestamp = now.toISOString();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const importDateStr = `${months[now.getMonth()]} ${now.getFullYear().toString().slice(-2)}`;


    newInvestors.forEach(ni => {
        const investorId = `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        const newInvestor: Investor = {
            id: investorId,
            name: ni.name,
            email: ni.email || '',
            joinDate: timestamp.split('T')[0],
            pin: Math.floor(1000 + Math.random() * 9000).toString(),
        };
        const newFinancialData: FinancialData = {
            investorName: ni.name,
            holdingsHistory: ni.holdings > 0 
                ? [{ date: importDateStr, value: ni.holdings }]
                : [],
            transactions: [],
            investmentGoal: 0,
        };
        updates[`/investors/${investorId}`] = newInvestor;
        updates[`/financial-data/${investorId}`] = newFinancialData;
    });

    updates['/last-updated'] = timestamp;

    if (Object.keys(updates).length > 1) { // more than just the timestamp
        await db.ref().update(updates);
    }
};

export const updateFinancialData = async (investorId: string, partialData: Partial<FinancialData>): Promise<void> => {
    const financialDataRef = db.ref(`/financial-data/${investorId}`);
    await financialDataRef.update(partialData);
    await db.ref('/last-updated').set(new Date().toISOString());
};

export const deleteInvestor = async (investorId: string): Promise<void> => {
    const updates: Record<string, null | string> = {
        [`/investors/${investorId}`]: null,
        [`/financial-data/${investorId}`]: null,
        '/last-updated': new Date().toISOString(),
    };
    await db.ref().update(updates);
};

export const saveStaff = async (staffMember: Staff): Promise<void> => {
    const updates: Record<string, any> = {
        [`/staff/${staffMember.id}`]: staffMember,
        '/last-updated': new Date().toISOString(),
    };
    await db.ref().update(updates);
};

export const deleteStaff = async (staffId: string): Promise<void> => {
    const updates: Record<string, null | string> = {
        [`/staff/${staffId}`]: null,
        '/last-updated': new Date().toISOString(),
    };
    await db.ref().update(updates);
};

export const addTransaction = async (investorId: string, transaction: Transaction): Promise<void> => {
    const transactionRef = db.ref(`/financial-data/${investorId}/transactions`);
    const snapshot = await transactionRef.get();
    const currentTransactions: Transaction[] = snapshot.val() || [];
    const newTransactions = [...currentTransactions, transaction];
    newTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    await transactionRef.set(newTransactions);
    await db.ref('/last-updated').set(new Date().toISOString());
};

export const deleteTransaction = async (investorId: string, transactionId: string): Promise<void> => {
    const transactionRef = db.ref(`/financial-data/${investorId}/transactions`);
    const snapshot = await transactionRef.get();
    const currentTransactions: Transaction[] = snapshot.val() || [];
    const newTransactions = currentTransactions.filter(t => t.id !== transactionId);
    await transactionRef.set(newTransactions);
    await db.ref('/last-updated').set(new Date().toISOString());
};

export const logAction = async (actor: Staff, action: string, details: string): Promise<AuditLog> => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: actor.id,
      actorName: actor.name,
      action,
      details,
    };
    const updates: Record<string, any> = {
        [`/audit-logs/${newLog.id}`]: newLog,
        '/last-updated': new Date().toISOString(),
    };
    await db.ref().update(updates);
    return newLog;
};

// --- Database Management Functions ---

export const getDatabaseStats = async (): Promise<DatabaseStats> => {
    const snapshot = await db.ref().get();
    if (!snapshot.exists()) return { investorCount: 0, staffCount: 0, logCount: 0, lastUpdated: null };
    
    const dbData = snapshot.val();
    return {
        investorCount: dbData.investors ? Object.keys(dbData.investors).length : 0,
        staffCount: dbData.staff ? Object.keys(dbData.staff).length : 0,
        logCount: dbData['audit-logs'] ? Object.keys(dbData['audit-logs']).length : 0,
        lastUpdated: dbData['last-updated'] || null,
    };
};

export const exportAllData = async (): Promise<DatabaseBackup> => {
     const [investors, financialData, staff, auditLogs] = await Promise.all([
        getInvestors(),
        getFinancialData(),
        getStaff(),
        getAuditLogs(),
    ]);
    return {
        investors,
        financialData,
        staff,
        auditLogs,
        exportedAt: new Date().toISOString(),
    };
};

export const resetDatabase = async (): Promise<void> => {
    console.log("Resetting Firebase database with mock data...");
    const initialData = {
        investors: arrayToObject(MOCK_INVESTORS),
        'financial-data': MOCK_FINANCIAL_DATA,
        staff: arrayToObject(MOCK_STAFF),
        'audit-logs': arrayToObject(MOCK_AUDIT_LOGS),
        'last-updated': new Date().toISOString()
    };
    await db.ref().set(initialData);
};
