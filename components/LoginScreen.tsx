import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { UserCheck, Lock, ChevronRight } from 'lucide-react';
import { User } from '../types';

const LoginScreen: React.FC = () => {
  const { availableUsers, login } = useCRM();
  const [selectedUserForPin, setSelectedUserForPin] = useState<User | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');

  const handleUserClick = (user: User) => {
      if (user.pin) {
          setSelectedUserForPin(user);
          setPinInput('');
          setError('');
      } else {
          login(user.id);
      }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedUserForPin) return;

      if (pinInput === selectedUserForPin.pin) {
          login(selectedUserForPin.id);
      } else {
          setError('Senha incorreta. Tente novamente.');
          setPinInput('');
      }
  };

  return (
    <div className="min-h-screen bg-neutral-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center border-t-8 border-green-600 relative overflow-hidden">
        {selectedUserForPin ? (
            <div className="animate-in fade-in slide-in-from-right duration-300">
                <div className="mb-6 text-center flex flex-col items-center">
                    <div className={`w-16 h-16 rounded-full ${selectedUserForPin.color} flex items-center justify-center font-bold text-2xl shadow-md text-white mb-4`}>
                        {selectedUserForPin.avatarInitials}
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Olá, {selectedUserForPin.name}</h2>
                    <p className="text-sm text-gray-500">Esta conta é protegida.</p>
                </div>

                <form onSubmit={handlePinSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Digite sua Senha (PIN)</label>
                        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-green-500">
                            <Lock size={18} className="text-gray-400"/>
                            <input 
                                autoFocus
                                type="password" 
                                inputMode="numeric"
                                className="bg-transparent outline-none w-full text-center font-bold text-lg tracking-widest"
                                placeholder="****"
                                maxLength={4}
                                value={pinInput}
                                onChange={(e) => setPinInput(e.target.value)}
                            />
                        </div>
                        {error && <p className="text-xs text-red-500 mt-2 font-bold">{error}</p>}
                    </div>

                    <button 
                        type="submit"
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
                    >
                        Entrar <ChevronRight size={18} />
                    </button>
                    
                    <button 
                        type="button"
                        onClick={() => setSelectedUserForPin(null)}
                        className="text-sm text-gray-400 hover:text-gray-600 underline"
                    >
                        Voltar / Trocar Usuário
                    </button>
                </form>
            </div>
        ) : (
            <div className="animate-in fade-in slide-in-from-left duration-300">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">
                        <span className="text-green-600">PATI</span>TOUR
                    </h1>
                    <p className="text-gray-500 text-sm tracking-wide uppercase">CRM Inteligente</p>
                </div>

                <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">Quem está acessando?</h2>

                <div className="space-y-3">
                {availableUsers.map((user: User) => (
                    <button
                    key={user.id}
                    onClick={() => handleUserClick(user)}
                    className="w-full flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-green-500 hover:bg-green-50 transition-all group"
                    >
                    <div className={`w-12 h-12 rounded-full ${user.color} flex items-center justify-center font-bold text-lg shadow-sm ${user.role === 'STANDARD' ? 'text-black' : 'text-white'}`}>
                        {user.avatarInitials}
                    </div>
                    <div className="text-left">
                        <p className="font-bold text-gray-800 group-hover:text-green-700">{user.name}</p>
                        <p className="text-xs text-gray-400 uppercase">{user.role === 'ADMIN' ? 'Diretoria' : 'Colaborador'}</p>
                    </div>
                    <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-green-600">
                        {user.pin ? <Lock size={18} /> : <UserCheck size={20} />}
                    </div>
                    </button>
                ))}
                </div>

                <p className="mt-8 text-xs text-gray-400">
                Acesso restrito. Dados financeiros visíveis apenas para Diretoria.
                </p>
            </div>
        )}
      </div>
    </div>
  );
};

export default LoginScreen;