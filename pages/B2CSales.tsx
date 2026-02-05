import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { B2CSale, B2CStatus, B2CCategory } from '../types';
import { Search, Plus, User, FileText, DollarSign, Calendar, X, Save, MapPin, Mail, Phone, Instagram, CreditCard, Tag, Sparkles, MessageSquare, BrainCircuit, Copy, Check } from 'lucide-react';
import { generateB2CPitch, suggestB2CNextStep } from '../services/geminiService';

const B2CSales = () => {
  const { b2cSales, addB2CSale, updateB2CSale, currentUser, availableUsers } = useCRM();
  const isAdmin = currentUser?.role === 'ADMIN';
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeDateField, setActiveDateField] = useState<string | null>(null);

  const [aiResult, setAiResult] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiMode, setAiMode] = useState<'PITCH' | 'NEXT_STEP' | null>(null);
  const [copiedAi, setCopiedAi] = useState(false);

  const SALES_CATEGORIES: B2CCategory[] = [
      'Viagem com crianças', 'Cruzeiros', 'Família', 'Grupos', 'Internacional'
  ];

  const initialFormState: Partial<B2CSale> = {
      clientName: '', cpf: '', rg: '', birthDate: '', email: '', phone: '',
      instagram: '', address: '', city: '', productOfInterest: '', categories: [],
      value: 0, status: B2CStatus.INTERESTED, firstContactDate: new Date().toISOString().split('T')[0],
      registrationDate: '', salesRepresentative: currentUser?.name || '', notes: ''
  };

  const [formData, setFormData] = useState<Partial<B2CSale>>(initialFormState);

  const filteredSales = (b2cSales || []).filter(s => 
      s.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.productOfInterest?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDateForDisplay = (isoDate?: string) => {
      if (!isoDate) return '';
      const parts = isoDate.split('-');
      if (parts.length !== 3) return isoDate;
      const [year, month, day] = parts;
      return `${day}/${month}/${year}`;
  };

  const handleRowClick = (sale: B2CSale) => {
      setEditingId(sale.id);
      setFormData({ ...sale });
      setAiResult('');
      setShowModal(true);
  };

  const handleNewSale = () => {
      setEditingId(null);
      setFormData(initialFormState);
      setAiResult('');
      setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const saleData: B2CSale = {
          id: editingId || Date.now().toString(),
          clientName: formData.clientName || 'Cliente',
          cpf: formData.cpf,
          rg: formData.rg,
          birthDate: formData.birthDate,
          email: formData.email || '',
          phone: formData.phone || '',
          instagram: formData.instagram,
          address: formData.address,
          city: formData.city,
          productOfInterest: formData.productOfInterest || '',
          categories: formData.categories || [],
          value: Number(formData.value) || 0,
          status: (formData.status as B2CStatus) || B2CStatus.INTERESTED,
          firstContactDate: formData.firstContactDate,
          registrationDate: formData.registrationDate || '',
          salesRepresentative: formData.salesRepresentative || '',
          notes: formData.notes
      };

      if (editingId) {
          updateB2CSale(editingId, saleData);
      } else {
          addB2CSale(saleData);
      }

      setShowModal(false);
      setEditingId(null);
      setFormData(initialFormState);
  };

  const handleCategoryToggle = (category: B2CCategory) => {
      setFormData(prev => {
          const current = prev.categories || [];
          if (current.includes(category)) {
              return { ...prev, categories: current.filter(c => c !== category) };
          } else {
              return { ...prev, categories: [...current, category] };
          }
      });
  };

  const handleAiPitch = async () => {
      setIsAiLoading(true);
      setAiMode('PITCH');
      const result = await generateB2CPitch(
          formData.clientName || 'Cliente',
          formData.productOfInterest || 'Viagem',
          formData.notes || ''
      );
      setAiResult(result);
      setIsAiLoading(false);
  };

  const handleAiNextStep = async () => {
      setIsAiLoading(true);
      setAiMode('NEXT_STEP');
      const result = await suggestB2CNextStep(
          formData.status as B2CStatus,
          formData.productOfInterest || 'Viagem',
          formData.notes || ''
      );
      setAiResult(result);
      setIsAiLoading(false);
  };

  const copyToClipboard = () => {
      navigator.clipboard.writeText(aiResult);
      setCopiedAi(true);
      setTimeout(() => setCopiedAi(false), 2000);
  };

  const getStatusColor = (status: B2CStatus) => {
      switch(status) {
          case B2CStatus.INTERESTED: return 'bg-gray-100 text-gray-700';
          case B2CStatus.QUOTE_SENT: return 'bg-yellow-100 text-yellow-800';
          case B2CStatus.WAITING_PAYMENT: return 'bg-orange-100 text-orange-800';
          case B2CStatus.SOLD: return 'bg-green-100 text-green-800';
          case B2CStatus.LOST: return 'bg-red-100 text-red-800';
          default: return 'bg-gray-100';
      }
  };

  return (
    <div className="p-4 md:p-8 h-screen flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Vendas Avulsas (Pais/B2C)</h2>
            <p className="text-sm md:text-base text-gray-500">Gestão de vendas individuais, ingressos e pacotes familiares</p>
        </div>
        <button onClick={handleNewSale} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-md">
            <Plus size={18} /> <span className="hidden sm:inline">Nova Venda</span>
        </button>
      </header>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
                type="text" 
                placeholder="Buscar por nome do cliente ou produto..." 
                className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto h-full">
            <table className="w-full text-left min-w-[900px]">
                <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                    <tr>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Cliente</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Produto / Categorias</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Valor</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Vendedor</th>
                        <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">1º Contato</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredSales.length > 0 ? filteredSales.map((sale) => (
                        <tr key={sale.id} onClick={() => handleRowClick(sale)} className="hover:bg-green-50/50 cursor-pointer transition-colors">
                            <td className="px-6 py-4">
                                <div className="font-medium text-gray-900">{sale.clientName}</div>
                                <div className="text-xs text-gray-500 flex flex-col">
                                    <span>{sale.phone}</span>
                                    <span className="text-[10px] text-gray-400">{sale.email}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                                <div className="truncate mb-1" title={sale.productOfInterest}>{sale.productOfInterest}</div>
                                <div className="flex flex-wrap gap-1">
                                    {sale.categories?.map((cat, idx) => (
                                        <span key={idx} className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-100 shadow-sm">{cat}</span>
                                    ))}
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-bold text-gray-900">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(sale.value || 0)}
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium shadow-sm ${getStatusColor(sale.status)}`}>{sale.status}</span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">{sale.salesRepresentative}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">{sale.firstContactDate?.split('-').reverse().join('/') || '-'}</td>
                        </tr>
                    )) : (
                        <tr><td colSpan={6} className="text-center py-10 text-gray-400 italic">Nenhuma venda encontrada.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center md:p-4">
            <div className="bg-white md:rounded-xl shadow-2xl w-full max-w-4xl h-full md:h-auto md:max-h-[90vh] overflow-hidden flex flex-col">
                <div className="p-4 md:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0 sticky top-0 z-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">{editingId ? 'Editar Venda' : 'Ficha de Venda (Pessoa Física)'}</h2>
                        <p className="text-xs text-gray-500">Preencha todos os dados para emissão de contratos/vouchers</p>
                    </div>
                    <button onClick={() => setShowModal(false)} className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full transition shadow-sm"><X size={20}/></button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-4 md:p-8 overflow-y-auto space-y-6 flex-1 bg-white">
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-green-700 uppercase flex items-center gap-2 border-b border-green-100 pb-2"><User size={16} /> Dados do Passageiro</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="lg:col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1">Nome Completo *</label>
                                <input required className="w-full p-3 md:p-2 border rounded-lg outline-none focus:ring-2 focus:ring-green-500 transition" value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} placeholder="Nome igual ao documento" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">CPF *</label>
                                <input className="w-full p-3 md:p-2 border rounded-lg outline-none focus:ring-2 focus:ring-green-500 transition" value={formData.cpf} onChange={e => setFormData({...formData, cpf: e.target.value})} placeholder="000.000.000-00" />
                            </div>
                             <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">RG</label>
                                <input className="w-full p-3 md:p-2 border rounded-lg outline-none focus:ring-2 focus:ring-green-500 transition" value={formData.rg} onChange={e => setFormData({...formData, rg: e.target.value})} placeholder="00.000.000-0" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-green-700 uppercase flex items-center gap-2 border-b border-green-100 pb-2"><Phone size={16} /> Contatos & Digital</h3>
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1"><Phone size={12}/> Celular / WhatsApp *</label>
                                <input required className="w-full p-3 md:p-2 border rounded-lg outline-none focus:ring-2 focus:ring-green-500 transition" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="(00) 90000-0000" />
                            </div>
                             <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1"><Mail size={12}/> Email *</label>
                                <input className="w-full p-3 md:p-2 border rounded-lg outline-none focus:ring-2 focus:ring-green-500 transition" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="cliente@email.com" />
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-green-700 mb-1 flex items-center gap-1"><Calendar size={12}/> Data do 1º Contato</label>
                                <input type="date" className="w-full p-3 md:p-2 border border-green-200 bg-green-50 rounded-lg outline-none focus:ring-2 focus:ring-green-500 transition" value={formData.firstContactDate} onChange={e => setFormData({...formData, firstContactDate: e.target.value})} />
                            </div>
                         </div>
                    </div>

                    <div className="space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                         <h3 className="text-sm font-bold text-green-700 uppercase flex items-center gap-2"><CreditCard size={16} /> Detalhes da Venda</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1">Produto / Serviço Adquirido</label>
                                <textarea rows={2} className="w-full p-3 md:p-2 border rounded-lg outline-none focus:ring-2 focus:ring-green-500 transition" value={formData.productOfInterest} onChange={e => setFormData({...formData, productOfInterest: e.target.value})} placeholder="Descreva o pacote" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-2 flex items-center gap-1"><Tag size={12}/> Categorias</label>
                                <div className="flex flex-wrap gap-2">
                                    {SALES_CATEGORIES.map(category => (
                                        <button key={category} type="button" onClick={() => handleCategoryToggle(category as B2CCategory)} className={`text-[10px] md:text-xs px-3 py-1.5 rounded-full border transition-all ${formData.categories?.includes(category as B2CCategory) ? 'bg-green-600 text-white border-green-600 font-bold shadow-md' : 'bg-white text-gray-600 border-gray-300 hover:border-green-400'}`}>
                                            {category}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Valor Final (R$)</label>
                                <input type="number" className="w-full p-3 md:p-2 border rounded-lg outline-none focus:ring-2 focus:ring-green-500 font-bold text-gray-700 transition" value={formData.value} onChange={e => setFormData({...formData, value: Number(e.target.value)})} />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                                <select className="w-full p-3 md:p-2 border rounded-lg outline-none focus:ring-2 focus:ring-green-500 bg-white transition" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as B2CStatus})}>
                                    {Object.values(B2CStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            
                            <div className="md:col-span-2 bg-indigo-50 border border-indigo-100 rounded-xl p-4 mt-2">
                                <div className="flex items-center gap-2 mb-3 text-indigo-700 font-bold text-sm"><Sparkles size={16} /><span>Assistente de Vendas Gemini</span></div>
                                <div className="flex flex-col sm:flex-row gap-2 mb-3">
                                    <button type="button" onClick={handleAiPitch} disabled={isAiLoading || !formData.clientName || !formData.productOfInterest} className="flex-1 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs py-2 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-sm"><MessageSquare size={14} /> Mensagem de Venda</button>
                                    <button type="button" onClick={handleAiNextStep} disabled={isAiLoading} className="flex-1 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs py-2 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-sm"><BrainCircuit size={14} /> Sugerir Próximo Passo</button>
                                </div>
                                {isAiLoading && <div className="text-xs text-indigo-400 text-center py-2 animate-pulse font-medium">Consultando Inteligência...</div>}
                                {aiResult && !isAiLoading && (
                                    <div className="bg-white rounded-lg border border-indigo-200 p-3 shadow-inner">
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="text-[10px] uppercase font-bold text-indigo-400">{aiMode === 'PITCH' ? 'Sugestão de Mensagem' : 'Ação Recomendada'}</span>
                                            <button type="button" onClick={copyToClipboard} className="text-indigo-400 hover:text-indigo-600 transition" title="Copiar">{copiedAi ? <Check size={14} /> : <Copy size={14} />}</button>
                                        </div>
                                        <p className="text-sm text-gray-700 whitespace-pre-wrap italic">"{aiResult}"</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex justify-end gap-3 pt-6 border-t sticky bottom-0 bg-white py-4 z-10">
                        <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition font-medium">Cancelar</button>
                        <button type="submit" className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 shadow-lg transition transform active:scale-95 font-bold"><Save size={18}/> {editingId ? 'Atualizar Venda' : 'Salvar Venda'}</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default B2CSales;