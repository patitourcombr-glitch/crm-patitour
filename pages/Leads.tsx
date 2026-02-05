
import React, { useState, useEffect } from 'react';
import { useCRM } from '../context/CRMContext';
import { Lead } from '../types';
import LeadDetailModal from '../components/LeadDetailModal';
import NewLeadModal from '../components/NewLeadModal';
import { Search, Filter, Plus, Lock, GraduationCap, Briefcase, Trash2 } from 'lucide-react';

const Leads = () => {
  const { leads, currentUser, selectedLeadId, setSelectedLeadId, deleteLead } = useCRM();
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showNewLeadModal, setShowNewLeadModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const isAdmin = currentUser?.role === 'ADMIN';

  useEffect(() => {
    if (selectedLeadId) {
      const lead = (leads || []).find(l => l.id === selectedLeadId);
      if (lead) {
        setSelectedLead(lead);
      }
      setSelectedLeadId(null);
    }
  }, [selectedLeadId, leads]);

  const formatDate = (dateString: string) => {
      if (!dateString) return '-';
      // Limpa o formato ISO (ex: 2026-02-04T08:00:00Z -> 2026-02-04)
      const cleanDate = dateString.includes('T') ? dateString.split('T')[0] : dateString;
      const parts = cleanDate.split('-');
      if (parts.length !== 3) return dateString;
      const [year, month, day] = parts;
      return `${day}/${month}/${year}`;
  };

  const handleDelete = (e: React.MouseEvent, id: string, name: string) => {
      e.stopPropagation();
      if (window.confirm(`Deseja realmente excluir permanentemente o lead "${name}"? Esta ação não pode ser desfeita.`)) {
          deleteLead(id);
      }
  };

  const filteredLeads = (leads || []).filter(l => 
    l.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 h-screen flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Meus Leads</h2>
            <p className="text-sm md:text-base text-gray-500">Gerencie escolas e empresas</p>
        </div>
        <button 
            onClick={() => setShowNewLeadModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-md"
        >
            <Plus size={18} /> <span className="hidden sm:inline">Novo Lead</span>
        </button>
      </header>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
                type="text" 
                placeholder="Buscar por nome ou empresa..." 
                className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 transition">
            <Filter size={18} /> <span className="hidden sm:inline">Filtros</span>
        </button>
      </div>

      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto h-full">
            <table className="w-full text-left min-w-[800px]">
                <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                    <tr>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Tipo</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Nome</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Instituição</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Estágio</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Valor Estimado</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Último Contato</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Ação</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredLeads.length > 0 ? filteredLeads.map((lead) => (
                        <tr 
                            key={lead.id} 
                            onClick={() => setSelectedLead(lead)}
                            className="hover:bg-green-50/50 cursor-pointer transition-colors group"
                        >
                            <td className="px-6 py-4">
                                {lead.type === 'COMPANY' ? (
                                    <div title="Empresa" className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
                                        <Briefcase size={16} />
                                    </div>
                                ) : (
                                    <div title="Escola" className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shadow-sm">
                                        <GraduationCap size={16} />
                                    </div>
                                )}
                            </td>
                            <td className="px-6 py-4">
                                <div className="font-medium text-gray-900">{lead.name}</div>
                                <div className="text-xs text-gray-500">{lead.email}</div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{lead.company}</td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium 
                                    ${lead.stage === 'Fechado Ganho' ? 'bg-green-100 text-green-700' : 'bg-patiyellow-100 text-yellow-800'}`}>
                                    {lead.stage}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                {isAdmin ? (
                                    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(lead.value || 0)
                                ) : (
                                    <span className="text-gray-400 flex items-center gap-1"><Lock size={12}/> --</span>
                                )}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">{formatDate(lead.lastContactDate)}</td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-3">
                                    <button className="text-green-600 hover:text-green-800 text-sm font-bold transition">Ver</button>
                                    <button 
                                        onClick={(e) => handleDelete(e, lead.id, lead.name)}
                                        className="text-red-300 hover:text-red-600 p-1 opacity-0 group-hover:opacity-100 transition-all"
                                        title="Excluir Lead"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan={7} className="text-center py-10 text-gray-400 italic">Nenhum lead encontrado.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {selectedLead && (
        <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)} />
      )}

      {showNewLeadModal && (
        <NewLeadModal onClose={() => setShowNewLeadModal(false)} />
      )}
    </div>
  );
};

export default Leads;
