import React from 'react';
import { LayoutDashboard, Users, Sparkles, BookUser, LogOut, ShoppingBag, X } from 'lucide-react';
import { useCRM } from '../context/CRMContext';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, isOpen = false, onClose }) => {
  const { currentUser, logout } = useCRM();
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'leads', label: 'Escolas / Leads', icon: Users },
    { id: 'contacts', label: 'Contatos / Profs', icon: BookUser },
    { id: 'b2c', label: 'Vendas Avulsas', icon: ShoppingBag },
  ];

  return (
    <>
        {isOpen && (
            <div 
                className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
                onClick={onClose}
            />
        )}

        <div className={`
            fixed top-0 left-0 h-screen bg-black text-white z-40 w-64 flex flex-col border-r border-neutral-900 shadow-2xl transition-transform duration-300 ease-in-out
            md:translate-x-0 md:static md:shadow-none
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="p-6 border-b border-neutral-900 flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <span className="text-green-600">PATI</span>TOUR
                </h1>
                <p className="text-xs text-neutral-500 mt-1 uppercase tracking-wider">CRM Inteligente</p>
            </div>
            {onClose && (
              <button onClick={onClose} className="md:hidden text-gray-400 hover:text-white">
                  <X size={24} />
              </button>
            )}
          </div>

          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  currentPage === item.id
                    ? 'bg-neutral-900 text-white font-medium border-l-4 border-green-600'
                    : 'text-neutral-500 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <item.icon size={20} className={currentPage === item.id ? 'text-green-600' : ''} />
                {item.label}
              </button>
            ))}
            
            <div className="mt-8 px-4">
                <div className="bg-neutral-900 rounded-xl p-4 border border-neutral-800">
                    <div className="flex items-center gap-2 text-patiorange-500 mb-2">
                        <Sparkles size={16} />
                        <span className="text-xs font-bold uppercase">Powered by Gemini</span>
                    </div>
                    <p className="text-xs text-neutral-500">
                        Sua IA está ativa e pronta para analisar interações.
                    </p>
                </div>
            </div>
          </nav>
          
          <div className="p-4 border-t border-neutral-900 bg-black">
            <div className="flex items-center gap-3 mb-3">
                <div className={`w-8 h-8 rounded-full ${currentUser?.color || 'bg-gray-500'} flex items-center justify-center text-sm font-bold text-white`}>
                    {currentUser?.avatarInitials}
                </div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-200">{currentUser?.name}</p>
                    <p className="text-[10px] text-neutral-500 uppercase">{currentUser?.role === 'ADMIN' ? 'Diretoria' : 'Colaborador'}</p>
                </div>
            </div>
            <button 
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 text-xs text-neutral-500 hover:text-red-500 transition py-2 rounded hover:bg-neutral-900"
            >
                <LogOut size={12} /> Sair do Sistema
            </button>
          </div>
        </div>
    </>
  );
};

export default Sidebar;