
import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { StandaloneContact } from '../types';
import { Search, Plus, Phone, Mail, Building, UserCheck, Megaphone, Cake, Copy, Check, Trash2 } from 'lucide-react';
import NewContactModal from '../components/NewContactModal';

const Contacts = () => {
  const { getAllContacts, deleteStandaloneContact } = useCRM();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'DECISOR' | 'CANAL'>('ALL');
  const [showNewContactModal, setShowNewContactModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState<StandaloneContact | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allContacts = getAllContacts();

  const filteredContacts = allContacts.filter(c => {
      const nameMatch = c.name?.toLowerCase().includes(searchTerm.toLowerCase());
      const schoolsMatch = c.schools?.some(s => s.schoolName?.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesSearch = nameMatch || schoolsMatch;
      const matchesFilter = filterType === 'ALL' ? true : 
                            filterType === 'DECISOR' ? c.type === 'DECISOR' : 
                            c.type === 'CANAL / INFLUENCIADOR';
      return matchesSearch && matchesFilter;
  });

  const handleCopyPhone = (e: React.MouseEvent, phone: string, id: string) => {
      e.stopPropagation();
      navigator.clipboard.writeText(phone);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCardClick = (contact: StandaloneContact) => {
      setSelectedContact(contact);
      setShowNewContactModal(true);
  };

  const handleDelete = (e: React.MouseEvent, contact: StandaloneContact) => {
      e.stopPropagation();
      if (window.confirm(`Deseja realmente excluir o contato "${contact.name}" da sua agenda?`)) {
          // Nota: Se o contato vier de um Lead (associatedContacts), ele não será apagado aqui.
          // Somente contatos criados de forma avulsa (StandaloneContact) são deletáveis por este ID.
          deleteStandaloneContact(contact.id);
      }
  };

  const handleNewContact = () => {
      setSelectedContact(null);
      setShowNewContactModal(true);
  };

  const formatDate = (dateString?: string) => {
      if (!dateString) return '';
      const cleanDate = dateString.includes('T') ? dateString.split('T')[0] : dateString;
      const parts = cleanDate.split('-');
      if (parts.length === 3) {
          const [year, month, day] = parts;
          return `${day}/${month}/${year}`;
      }
      return dateString;
  };

  return (
    <div className="p-4 md:p-8 h-screen flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Agenda de Contatos</h2>
            <p className="text-sm md:text-base text-gray-500">Professores, Coordenadores e Parceiros</p>
        </div>
        <button 
            onClick={handleNewContact}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-md"
        >
            <Plus size={18} /> <span className="hidden sm:inline">Novo Contato</span>
        </button>
      </header>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
                type="text" 
                placeholder="Buscar por nome, cargo ou escola..." 
                className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
            <button 
                onClick={() => setFilterType('ALL')}
                className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg border transition whitespace-nowrap ${filterType === 'ALL' ? 'bg-green-50 border-green-200 text-green-700 shadow-sm' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
                Todos
            </button>
            <button 
                onClick={() => setFilterType('CANAL')}
                className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg border transition flex items-center gap-2 whitespace-nowrap ${filterType === 'CANAL' ? 'bg-green-50 border-green-200 text-green-700 shadow-sm' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
                <Megaphone size={14}/> <span className="hidden sm:inline">Canais / Profs</span><span className="sm:hidden">Profs</span>
            </button>
            <button 
                onClick={() => setFilterType('DECISOR')}
                className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg border transition flex items-center gap-2 whitespace-nowrap ${filterType === 'DECISOR' ? 'bg-green-50 border-green-200 text-green-700 shadow-sm' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
                <UserCheck size={14}/> <span className="hidden sm:inline">Decisores</span><span className="sm:hidden">Decisor</span>
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-10 pr-1">
          {filteredContacts.length > 0 ? filteredContacts.map((contact) => (
              <div 
                key={contact.id} 
                onClick={() => handleCardClick(contact)}
                className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all relative group cursor-pointer"
              >
                  <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm
                            ${contact.type === 'DECISOR' ? 'bg-green-600' : 'bg-patiorange-500'}`}>
                              {contact.name?.charAt(0) || '?'}
                          </div>
                          <div>
                              <h3 className="font-bold text-gray-800">{contact.name}</h3>
                              <p className="text-xs text-gray-500">{contact.role}</p>
                          </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full border uppercase
                            ${contact.type === 'DECISOR' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'}`}>
                            {contact.type === 'DECISOR' ? 'Decisor' : 'Canal'}
                        </span>
                        <button 
                            onClick={(e) => handleDelete(e, contact)}
                            className="p-1 text-gray-300 hover:text-red-500 transition opacity-0 group-hover:opacity-100"
                            title="Excluir Contato"
                        >
                            <Trash2 size={16} />
                        </button>
                      </div>
                  </div>

                  <div className="space-y-2 mt-4">
                      {contact.schools && contact.schools.length > 0 ? (
                          <div className="flex flex-col gap-1">
                              <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                                  <Building size={10}/> Vínculos:
                              </span>
                              {contact.schools.map((school, i) => (
                                  <span key={i} className="text-xs text-gray-700 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 truncate shadow-sm">
                                      {school.schoolName}
                                  </span>
                              ))}
                          </div>
                      ) : (
                          <div className="text-xs text-gray-400 italic">Sem vínculo escolar definido</div>
                      )}
                      
                      {contact.phone && (
                          <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-2 rounded mt-2 border border-gray-100">
                              <div className="flex items-center gap-2">
                                <Phone size={14} className="text-green-600"/>
                                <span className="text-xs md:text-sm">{contact.phone}</span>
                              </div>
                              <div className="flex gap-1">
                                  <button 
                                    onClick={(e) => handleCopyPhone(e, contact.phone || '', contact.id)}
                                    className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600 transition"
                                    title="Copiar Número"
                                  >
                                      {copiedId === contact.id ? <Check size={14} className="text-green-600"/> : <Copy size={14} />}
                                  </button>
                              </div>
                          </div>
                      )}

                      {contact.email && (
                          <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 px-2 truncate">
                              <Mail size={14} className="text-gray-400 shrink-0"/>
                              <a href={`mailto:${contact.email}`} onClick={(e) => e.stopPropagation()} className="hover:text-green-600 truncate">{contact.email}</a>
                          </div>
                      )}

                      {contact.birthday && (
                          <div className="flex items-center gap-2 text-xs md:text-sm text-pink-600 font-medium px-2">
                              <Cake size={14} className="text-pink-400 shrink-0"/>
                              <span>{formatDate(contact.birthday)}</span>
                          </div>
                      )}
                  </div>
              </div>
          )) : (
              <div className="col-span-full text-center py-10 text-gray-400 italic">
                  Nenhum contato encontrado com esses filtros.
              </div>
          )}
      </div>

      {showNewContactModal && (
          <NewContactModal 
            onClose={() => setShowNewContactModal(false)} 
            contactToEdit={selectedContact}
          />
      )}
    </div>
  );
};

export default Contacts;
