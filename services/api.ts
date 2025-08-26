
import { MOCK_INVESTORS, MOCK_FINANCIAL_DATA, MOCK_STAFF, MOCK_AUDIT_LOGS } from '../data/mockData';
import type { Investor, FinancialData, Staff, AuditLog } from '../types';

// --- LocalStorage Keys ---
const DB_INVESTORS_KEY = 'y-invest-investors';
const DB_FINANCIAL_DATA_KEY = 'y-invest-financial-data';
const DB_STAFF_KEY = 'y-invest-staff';
const DB_AUDIT_LOGS_KEY = 'y-invest-audit-logs';
const DB_LAST_UPDATED_KEY = 'y-invest-last-updated';

// Mapping of "API endpoints" to localStorage keys
const apiEndpoints: Record<string, string> = {
    '/investors': DB_INVESTORS_KEY,
    '/financial-data': DB_FINANCIAL_DATA_KEY,
    '/staff': DB_STAFF_KEY,
    '/audit-logs': DB_AUDIT_LOGS_KEY,
    '/last-updated': DB_LAST_UPDATED_KEY,
};

// Mock data mapping for fallback
const mockDataMap: Record<string, any> = {
    '/investors': MOCK_INVESTORS,
    '/financial-data': MOCK_FINANCIAL_DATA,
    '/staff': MOCK_STAFF,
    '/audit-logs': MOCK_AUDIT_LOGS,
};


// --- Helper Functions ---
const getData = <T>(key: string): T | null => {
    try {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error(`Error reading from localStorage key “${key}”:`, error);
        return null;
    }
};

const setData = <T>(key:string, data: T): void => {
    try {
        window.localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error(`Error writing to localStorage key “${key}”:`, error);
    }
};

// --- API Simulation ---

const simulateApiCall = <T>(data: T, delay: number = 150): Promise<T> => {
    return new Promise(resolve => setTimeout(() => resolve(data), delay));
};


// --- Backend Seeding Logic (simulated) ---
const initializeBackend = () => {
    if (getData(DB_STAFF_KEY) === null) {
        console.log("Simulating first-time backend initialization: Seeding data...");
        setData(DB_INVESTORS_KEY, MOCK_INVESTORS);
        setData(DB_FINANCIAL_DATA_KEY, MOCK_FINANCIAL_DATA);
        setData(DB_STAFF_KEY, MOCK_STAFF);
        setData(DB_AUDIT_LOGS_KEY, MOCK_AUDIT_LOGS);
        setData(DB_LAST_UPDATED_KEY, new Date().toISOString());
    }
};
initializeBackend(); // Run on script load, like a server starting up.


// --- Simulated REST API Client ---

export const api = {
    async get<T>(endpoint: string): Promise<T> {
        const key = apiEndpoints[endpoint];
        if (!key) throw new Error(`API GET endpoint not found: ${endpoint}`);

        const data = getData<T>(key);
        
        // If data is null (e.g. after a reset), return default mock data.
        if (data === null) {
            const fallbackData = mockDataMap[endpoint] || (endpoint === '/last-updated' ? null : []);
            return simulateApiCall(fallbackData as T);
        }

        return simulateApiCall(data);
    },

    async put<T>(endpoint: string, payload: T): Promise<T> {
        const key = apiEndpoints[endpoint];
        if (!key) throw new Error(`API PUT endpoint not found: ${endpoint}`);

        // PUT replaces the entire resource at the endpoint.
        setData(key, payload);
        setData(DB_LAST_UPDATED_KEY, new Date().toISOString());

        return simulateApiCall(payload);
    },

    // A special method for resetting the entire 'backend'
    async reset(): Promise<{ success: true }> {
        console.log("Simulating backend reset...");
        Object.values(apiEndpoints).forEach(key => localStorage.removeItem(key));
        initializeBackend(); // Re-seed with fresh mock data
        return simulateApiCall({ success: true });
    }
};
