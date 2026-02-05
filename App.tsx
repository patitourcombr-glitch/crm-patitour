import React, { useState, useEffect } from 'react';
import { CRMProvider, useCRM } from './context/CRMContext';
import Sidebar from './components/Sidebar';
import LoginScreen from './components/LoginScreen';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Contacts from './pages/Contacts';
import B2CSales from './pages/B2CSales';
import { Menu, Loader2 } from 'lucide-react';

const AppContent = () => {
  const { currentUser, isLoading, selectedLeadId } = useCRM();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Se um ID de lead foi selecionado em outro lugar (Dashboard), navega para Leads
    if (selectedLeadId) {
      setCurrentPage('leads');
    }
  }, [selectedLeadId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-green-700">
        <Loader2 size={48} className="animate-spin mb-4" />
        <h2 className="text-xl font-bold">Carregando CRM Patitour...</h2>
        <p className="text-sm text-gray-500 mt-2">Sincronizando com Google Sheets</p>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={(page) => setCurrentPage(page)} />;
      case 'leads':
        return <Leads />;
      case 'contacts':
        return <Contacts />;
      case 'b2c':
        return <B2CSales />;
      default:
        return <div className="p-8 text-center text-gray-500">Página em construção...</div>;
    }
  };

  const handleNavigate = (page: string) => {
      setCurrentPage(page);
      setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex flex-col md:flex-row bg-slate-50 min-h-screen">
      <div className="md:hidden bg-black text-white p-4 flex justify-between items-center sticky top-0 z-20 shadow-md">
           <div className="font-bold text-lg flex items-center gap-1">
                <span className="text-green-600">PATI</span>TOUR
           </div>
           <button onClick={() => setIsMobileMenuOpen(true)} className="p-1">
                <Menu size={24} />
           </button>
      </div>

      <Sidebar 
        currentPage={currentPage} 
        onNavigate={handleNavigate} 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      
      <main className="flex-1 md:ml-0 w-full overflow-hidden">
          {renderPage()}
      </main>
    </div>
  );
};

const App = () => {
  return (
    <CRMProvider>
      <AppContent />
    </CRMProvider>
  );
};

export default App;