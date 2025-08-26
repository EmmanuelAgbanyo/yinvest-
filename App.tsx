import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import InvestorView from './components/UserView';
import AdminView from './components/AdminView';
import LoginView from './components/LoginView';
import Homepage from './components/Homepage';
import InvestorSelectionModal from './components/InvestorSelectionModal';
import InvestorPinModal from './components/InvestorPinModal';
import * as db from './services/databaseService';
import { db as firebaseDb, authReady } from './services/firebase';
import type firebase from 'firebase/compat/app';
import type { Investor, FinancialData, Staff, AuditLog, Transaction, ExtractedInvestor } from './types';
import Spinner from './components/common/Spinner';
import Footer from './components/common/Footer';
import ChatbotWidget from './components/common/ChatbotWidget';

type View = 'homepage' | 'login' | 'investor' | 'admin';

const App: React.FC = () => {
  const [view, setView] = useState<View>('homepage');
  const [loggedInStaff, setLoggedInStaff] = useState<Staff | null>(null);
  const [activeInvestor, setActiveInvestor] = useState<Investor | null>(null);
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [financialData, setFinancialData] = useState<Record<string, FinancialData>>({});
  const [staff, setStaff] = useState<Staff[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // State for the new investor login flow
  const [matchingInvestors, setMatchingInvestors] = useState<Investor[] | null>(null);
  const [investorForPinEntry, setInvestorForPinEntry] = useState<Investor | null>(null);

  useEffect(() => {
    const investorsRef = firebaseDb.ref('/investors');
    const financialDataRef = firebaseDb.ref('/financial-data');
    const staffRef = firebaseDb.ref('/staff');
    const auditLogsRef = firebaseDb.ref('/audit-logs');

    const investorsCallback = (snapshot: firebase.database.DataSnapshot) => setInvestors(snapshot.val() ? Object.values(snapshot.val()) : []);
    const financialDataCallback = (snapshot: firebase.database.DataSnapshot) => setFinancialData(snapshot.val() || {});
    const staffCallback = (snapshot: firebase.database.DataSnapshot) => setStaff(snapshot.val() ? Object.values(snapshot.val()) : []);
    const auditLogsCallback = (snapshot: firebase.database.DataSnapshot) => {
        const data = snapshot.val();
        const logsArray: AuditLog[] = data ? Object.values(data) : [];
        logsArray.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setAuditLogs(logsArray);
    };

    const initializeApp = async () => {
      try {
        await authReady;
        const snapshot = await firebaseDb.ref('staff').get();
        if (!snapshot.exists()) {
            console.log("Firebase is empty. Seeding with initial data.");
            await db.resetDatabase();
        }
        
        investorsRef.on('value', investorsCallback);
        financialDataRef.on('value', financialDataCallback);
        staffRef.on('value', staffCallback);
        auditLogsRef.on('value', auditLogsCallback);

      } catch (error) {
          console.error("Application initialization failed:", error);
          alert("A critical error occurred while starting the application. Please check the console and refresh the page.");
      } finally {
          setIsLoading(false);
      }
    };

    initializeApp();

    return () => {
      investorsRef.off('value', investorsCallback);
      financialDataRef.off('value', financialDataCallback);
      staffRef.off('value', staffCallback);
      auditLogsRef.off('value', auditLogsCallback);
    };
  }, []);

  useEffect(() => {
    if (isLoading) return;

    if (loggedInStaff) {
      const staffStillExists = staff.find(s => s.id === loggedInStaff.id);
      if (!staffStillExists) {
        handleLogout();
      } else if (JSON.stringify(staffStillExists) !== JSON.stringify(loggedInStaff)) {
        setLoggedInStaff(staffStillExists);
      }
    }

    if (activeInvestor) {
        const investorStillExists = investors.find(i => i.id === activeInvestor.id);
        if (!investorStillExists) {
            handleReturnHome();
        } else if (JSON.stringify(investorStillExists) !== JSON.stringify(activeInvestor)) {
            setActiveInvestor(investorStillExists);
        }
    }
  }, [investors, staff, loggedInStaff, activeInvestor, isLoading]);

  const logAction = useCallback(async (actor: Staff, action: string, details: string) => {
    await db.logAction(actor, action, details);
  }, []);

  const handleAdminLogin = useCallback((email: string, password: string) => {
    setLoginError('');
    const lowerCaseEmail = email.toLowerCase();
    
    const staffMember = staff.find(s => s.email.toLowerCase() === lowerCaseEmail);
    if (staffMember && password === 'admin123') { // Using a simple password for demo
        setLoggedInStaff(staffMember);
        setView('admin');
        return;
    }
    
    setLoginError('Invalid email or password.');
  }, [staff]);
  
  const handleSearchInvestors = useCallback(async (query: string): Promise<boolean> => {
    const lowerCaseQuery = query.toLowerCase().trim();
    if (!lowerCaseQuery) return false;

    const matches = investors.filter(i => 
        (i.email && i.email.toLowerCase() === lowerCaseQuery) ||
        i.name.toLowerCase().includes(lowerCaseQuery) ||
        i.id.toLowerCase() === lowerCaseQuery
    );

    if (matches.length > 0) {
        if (matches.length === 1) {
             setInvestorForPinEntry(matches[0]);
        } else {
            setMatchingInvestors(matches);
        }
        return true;
    }
    return false;
  }, [investors]);

  const handlePinVerification = useCallback(async (pin: string): Promise<boolean> => {
      if (!investorForPinEntry) return false;
      
      // Simulate network delay for better UX
      await new Promise(resolve => setTimeout(resolve, 300));

      if (investorForPinEntry.pin === pin) {
          setActiveInvestor(investorForPinEntry);
          setView('investor');
          setInvestorForPinEntry(null); // Clear pin entry state
          return true;
      }
      return false;
  }, [investorForPinEntry]);

  const closeInvestorLoginModals = useCallback(() => {
    setMatchingInvestors(null);
    setInvestorForPinEntry(null);
  }, []);

  const handleLogout = useCallback(() => {
    setLoggedInStaff(null);
    setView('homepage');
  }, []);

  const handleReturnHome = useCallback(() => {
    setActiveInvestor(null);
    setView('homepage');
  }, []);

  const handleGoToLogin = useCallback(() => setView('login'), []);

  const handleSaveInvestor = useCallback(async (investor: Investor, data: FinancialData) => {
      const isNew = !investors.some(i => i.id === investor.id);
      const action = isNew ? 'CREATE_INVESTOR' : 'UPDATE_INVESTOR';
      const details = action === 'CREATE_INVESTOR' 
        ? `Created new investor '${investor.name}'.`
        : `Updated profile for investor '${investor.name}'.`;

      await db.saveInvestor(investor, data);
      if(loggedInStaff) await logAction(loggedInStaff, action, details);
  }, [loggedInStaff, logAction, investors]);

  const handleBatchSaveInvestors = useCallback(async (investorsToCreate: ExtractedInvestor[]) => {
    await db.batchSaveInvestors(investorsToCreate);
    if (loggedInStaff) {
        await logAction(loggedInStaff, 'BATCH_CREATE_INVESTORS', `Imported ${investorsToCreate.length} new investors via file upload.`);
    }
  }, [loggedInStaff, logAction]);

  const handleDeleteInvestor = useCallback(async (investorId: string) => {
      const investorName = investors.find(i => i.id === investorId)?.name || 'Unknown';
      await db.deleteInvestor(investorId);
      if(loggedInStaff) await logAction(loggedInStaff, 'DELETE_INVESTOR', `Deleted investor '${investorName}' (ID: ${investorId}).`);
  }, [loggedInStaff, logAction, investors]);

  const handleSaveStaff = useCallback(async (staffMember: Staff) => {
      const isNew = staff.findIndex(s => s.id === staffMember.id) === -1;
      const action = isNew ? 'CREATE_STAFF' : 'UPDATE_STAFF';
      const details = isNew
        ? `Created new staff member '${staffMember.name}'.`
        : `Updated profile for staff member '${staffMember.name}'.`;
      
      await db.saveStaff(staffMember);
      if(loggedInStaff) await logAction(loggedInStaff, action, details);
  }, [loggedInStaff, logAction, staff]);

  const handleDeleteStaff = useCallback(async (staffId: string) => {
      const staffName = staff.find(s => s.id === staffId)?.name || 'Unknown';
      await db.deleteStaff(staffId);
      if(loggedInStaff) await logAction(loggedInStaff, 'DELETE_STAFF', `Deleted staff member '${staffName}' (ID: ${staffId}).`);
  }, [loggedInStaff, logAction, staff]);

  const handleAddTransaction = useCallback(async (investorId: string, transaction: Transaction) => {
    await db.addTransaction(investorId, transaction);
    if(loggedInStaff) {
      const investorName = investors.find(i => i.id === investorId)?.name || 'Unknown';
      await logAction(loggedInStaff, 'ADD_TRANSACTION', `Added transaction for ${investorName}.`);
    }
  }, [loggedInStaff, logAction, investors]);

  const handleDeleteTransaction = useCallback(async (investorId: string, transactionId: string) => {
    if(window.confirm('Are you sure you want to delete this transaction?')) {
      await db.deleteTransaction(investorId, transactionId);
      if(loggedInStaff) {
        const investorName = investors.find(i => i.id === investorId)?.name || 'Unknown';
        await logAction(loggedInStaff, 'DELETE_TRANSACTION', `Deleted transaction for ${investorName}.`);
      }
    }
  }, [loggedInStaff, logAction, investors]);

  const handleUpdateFinancialData = useCallback(async (investorId: string, partialData: Partial<FinancialData>) => {
    // This action is performed by the investor, so no staff audit log is created here.
    // The admin equivalent is handleSaveInvestor, which IS logged.
    await db.updateFinancialData(investorId, partialData);
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      );
    }
    switch (view) {
        case 'homepage': return <Homepage onSearchInvestors={handleSearchInvestors} />;
        case 'login': return <LoginView onLogin={handleAdminLogin} error={loginError} />;
        case 'investor':
            if (activeInvestor && financialData[activeInvestor.id]) {
                return <InvestorView
                  investor={activeInvestor}
                  financialData={financialData[activeInvestor.id]}
                  allInvestors={investors}
                  allFinancialData={financialData}
                  onAddTransaction={handleAddTransaction}
                  onDeleteTransaction={handleDeleteTransaction}
                  onUpdateFinancialData={handleUpdateFinancialData}
                />;
            }
             handleReturnHome(); // Failsafe if data is missing
            return <div className="flex justify-center items-center h-full"><Spinner /></div>;
        case 'admin':
            if (loggedInStaff) {
                return <AdminView 
                  loggedInStaff={loggedInStaff} 
                  investors={investors} 
                  financialData={financialData}
                  staff={staff}
                  auditLogs={auditLogs}
                  onSaveInvestor={handleSaveInvestor}
                  onDeleteInvestor={handleDeleteInvestor}
                  onSaveStaff={handleSaveStaff}
                  onDeleteStaff={handleDeleteStaff}
                  onBatchSaveInvestors={handleBatchSaveInvestors}
                />;
            }
            handleLogout(); // Failsafe if staff data is missing
            return <div className="flex justify-center items-center h-full"><Spinner /></div>;
        default: return <Homepage onSearchInvestors={handleSearchInvestors} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Header 
        view={view} 
        loggedInStaff={loggedInStaff} 
        activeInvestor={activeInvestor}
        onLogout={handleLogout}
        onReturnHome={handleReturnHome}
        onGoToLogin={handleGoToLogin}
      />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8 flex-grow">
        {renderContent()}
      </main>
      <Footer />

      {matchingInvestors && (
          <InvestorSelectionModal
              investors={matchingInvestors}
              onSelect={(investor) => {
                  setMatchingInvestors(null);
                  setInvestorForPinEntry(investor);
              }}
              onClose={closeInvestorLoginModals}
          />
      )}

      {investorForPinEntry && !activeInvestor && (
          <InvestorPinModal
              investor={investorForPinEntry}
              onVerify={handlePinVerification}
              onClose={closeInvestorLoginModals}
              onBack={() => {
                  setInvestorForPinEntry(null);
                  if (matchingInvestors && matchingInvestors.length > 1) {
                      // Re-open selection modal if there were multiple choices
                      setMatchingInvestors(matchingInvestors);
                  }
              }}
          />
      )}
      
      <ChatbotWidget />
    </div>
  );
};

export default App;