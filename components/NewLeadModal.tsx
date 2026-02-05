import React, { useState, useEffect } from 'react';
import { useCRM } from '../context/CRMContext';
import { Lead, PipelineStage, LeadTemperature, LeadType } from '../types';
import { X, Building, User, MapPin, Phone, Mail, Thermometer, Info, Calendar, MessageCircle, Instagram, Link as LinkIcon, Users, Cake, Lock, Copy, GraduationCap, Briefcase, Save } from 'lucide-react';

interface NewLeadModalProps {
  onClose: () => void;
  leadToEdit?: Lead;
}

const NewLeadModal: React.FC<NewLeadModalProps> = ({ onClose, leadToEdit }) => {
  const { addLead, updateLead, currentUser, availableUsers } = useCRM();
  const [leadType, setLeadType] = useState<LeadType>(leadToEdit?.type || 'SCHOOL');

  const initialFormData: Partial<Lead> = {
    name: '', company: '', email: '', phone: '', website: '', instagram: '',
    whatsapp: '', prefersWhatsapp: false, address: '', city: '', coordinatorName: '',
    coordinatorEmail: '', coordinatorBirthday: '', coordinatorPhone: '', firstContactName: '',
    firstContactObservation: '', salesRepresentative: currentUser?.name || '',
    temperature: 'MORNO', registrationDate: new Date().toISOString().split('T')[0],
    source: '', value: 0, numberOfStudents: 0
  };

  const [formData, setFormData] = useState<Partial<Lead>>(initialFormData);

  useEffect(() => {
    if (leadToEdit) {
      setFormData({ ...leadToEdit });
    }
  }, [leadToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const createLeadObject = (): Lead => {
    const companyName = formData.company || formData.name?.split(' - ')[0] || 'Sem Nome';
    const leadName = formData.name || companyName;

    return {
      id: leadToEdit?.id || Date.now().toString(),
      type: leadType,
      name: leadName,
      company: companyName,
      email: formData.email || '',
      phone: formData.phone || '',
      website: formData.website || '',
      instagram: formData.instagram || '',
      whatsapp: formData.whatsapp || '',
      prefersWhatsapp: !!formData.prefersWhatsapp,
      address: formData.address || '',
      city: formData.city || '',
      coordinatorName: formData.coordinatorName || '',
      coordinatorEmail: formData.coordinatorEmail || '',
      coordinatorBirthday: formData.coordinatorBirthday || '',
      coordinatorPhone: formData.coordinatorPhone || '',
      firstContactName: formData.firstContactName || '',
      firstContactObservation: formData.firstContactObservation || '',
      salesRepresentative: formData.salesRepresentative || '',
      temperature: (formData.temperature as LeadTemperature) || 'MORNO',
      registrationDate: formData.registrationDate || new Date().toISOString().split('T')[0],
      source: formData.source || 'Manual',
      stage: leadToEdit?.stage || PipelineStage.NEW_LEAD,
      value: Number(formData.value) || 0,
      numberOfStudents: Number(formData.numberOfStudents) || 0,
      closedProjects: leadToEdit?.closedProjects || '',
      lastContactDate: leadToEdit?.lastContactDate || new Date().toISOString().split('T')[0],
      interactions: leadToEdit?.interactions || [],
      tasks: leadToEdit?.tasks || [],
      associatedContacts: leadToEdit?.associatedContacts || [],
      aiSummary: leadToEdit?.aiSummary || '',
      nextSuggestedAction: leadToEdit?.nextSuggestedAction || ''
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const leadData = createLeadObject();
    if (leadToEdit) {
        updateLead(leadToEdit.id, leadData);
    } else {
        addLead(leadData);
    }
    onClose();
  };

  const handleSaveAndAddSector = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!formData.name) {
        alert("Preencha o nome da instituição.");
        return;
    }
    const newLead = createLeadObject();
    if (leadToEdit) newLead.id = (Date.now() + Math.random()).toString(); 
    addLead(newLead);
    
    const baseName = formData.name?.includes(' - ') ? formData.name.split(' - ')[0] : formData.name;
    setFormData(prev => ({
        ...prev,
        name: `${baseName} - `, 
        coordinatorName: '', coordinatorEmail: '', coordinatorBirthday: '', coordinatorPhone: '',
        whatsapp: '', prefersWhatsapp: false, numberOfStudents: 0, value: 0,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-0 md:p-4">
      <div className="bg-white md:rounded-2xl shadow-2xl w-full max-w-5xl h-full md:h-auto md:max-h-[95vh] overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0 sticky top-0 z-10 backdrop-blur-sm">
          <div>
            <h2 className="text-xl font-black text-gray-800 tracking-tight">{leadToEdit ? 'Editar Cadastro' : 'Novo Cadastro'}</h2>
            <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{leadToEdit ? 'Atualize os dados abaixo' : 'Selecione o tipo de cliente abaixo'}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full transition shadow-inner">
            <X size={24} className="text-gray-600" />
          </button>
        </div>

        <div className="flex border-b border-gray-100 bg-gray-50/50 shrink-0 p-1 gap-1">
            <button type="button" onClick={() => setLeadType('SCHOOL')} className={`flex-1 py-3 flex items-center justify-center gap-2 font-black transition text-xs rounded-xl ${leadType === 'SCHOOL' ? 'bg-white text-green-700 shadow-sm border border-gray-100' : 'text-gray-400 hover:text-gray-600'}`}>
                <GraduationCap size={18} /> Escola
            </button>
            <button type="button" onClick={() => setLeadType('COMPANY')} className={`flex-1 py-3 flex items-center justify-center gap-2 font-black transition text-xs rounded-xl ${leadType === 'COMPANY' ? 'bg-white text-blue-700 shadow-sm border border-gray-100' : 'text-gray-400 hover:text-gray-600'}`}>
                <Briefcase size={18} /> Empresa
            </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 md:p-8 overflow-y-auto space-y-8 flex-1 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-5">
                <h3 className="text-xs font-black text-green-700 uppercase flex items-center gap-2 border-b border-green-50 pb-2 tracking-widest"><Building size={16} /> Dados da Instituição & Digital</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest">{leadType === 'SCHOOL' ? 'Nome da Escola / Setor *' : 'Nome da Empresa *'}</label>
                        <input required name="name" value={formData.name} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition font-medium" placeholder={leadType === 'SCHOOL' ? "Ex: Colégio Santa Maria - Infantil" : "Ex: TechCorp Inovação"} />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Instagram size={12}/> Instagram</label>
                        <input name="instagram" value={formData.instagram} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="@perfil" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><LinkIcon size={12}/> Site / Web</label>
                        <input name="website" value={formData.website} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="www.site.com.br" />
                    </div>
                </div>

                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 shadow-inner">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Phone size={12}/> Telefone Geral (Fixo)</label>
                            <input name="phone" value={formData.phone} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white shadow-sm transition" placeholder="(00) 0000-0000" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Mail size={12}/> Email Geral</label>
                            <input name="email" value={formData.email} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white shadow-sm transition" placeholder="contato@empresa.com.br" />
                        </div>
                        <div className="md:col-span-2 border-t border-gray-200 pt-3 mt-1">
                            <label className="block text-[10px] font-black text-green-700 mb-2 flex items-center gap-1 tracking-widest"><MessageCircle size={14} /> {leadType === 'SCHOOL' ? 'WhatsApp do Setor / Coord.' : 'WhatsApp do RH / Comprador'}</label>
                            <div className="flex flex-col md:flex-row gap-4 md:items-center">
                                <input name="whatsapp" value={formData.whatsapp} onChange={handleChange} className="flex-1 p-3 md:p-2 border border-green-200 bg-green-50/50 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="Número WhatsApp (Ex: 11 99999-9999)" />
                                <div className="flex items-center gap-2">
                                    <input type="checkbox" name="prefersWhatsapp" id="prefersWhatsapp" checked={formData.prefersWhatsapp} onChange={handleCheckboxChange} className="w-5 h-5 text-green-600 rounded-lg focus:ring-green-500 border-gray-300 transition" />
                                    <label htmlFor="prefersWhatsapp" className="text-xs font-bold text-gray-600">Prefere Whats?</label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-green-50/50 p-5 rounded-3xl border border-green-100 space-y-5 h-fit shadow-lg shadow-green-900/5">
                <div>
                     <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 flex items-center gap-1.5 tracking-widest"><Calendar size={14} /> Data do 1º Contato</label>
                     <input type="date" name="registrationDate" value={formData.registrationDate} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-sm font-bold bg-white shadow-sm transition" />
                </div>
                <div>
                     <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 flex items-center gap-1.5 tracking-widest"><Thermometer size={14} /> Temperatura Inicial</label>
                     <select name="temperature" value={formData.temperature} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-xs font-black bg-white shadow-sm transition cursor-pointer"
                        style={{ color: formData.temperature === 'FOGOOOOOO' ? '#b91c1c' : formData.temperature === 'QUENTE' ? '#92400e' : '#4b5563' }} >
                        <option value="FOGOOOOOO">FOGOOOOOO 🔥</option>
                        <option value="QUENTE">QUENTE 🟤</option>
                        <option value="MORNO">MORNO 🟡</option>
                        <option value="FRIO">FRIO 🟣</option>
                        <option value="FROZEN">FROZEN ⚪</option>
                        <option value="CAI FORA, NÃO LIGAR MAIS">CAI FORA 🚫</option>
                     </select>
                </div>
                <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase mb-2 tracking-widest">Quem Captou?</label>
                    <select name="salesRepresentative" value={formData.salesRepresentative} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-xs font-bold bg-white shadow-sm transition cursor-pointer">
                        {availableUsers.map(user => <option key={user.id} value={user.name}>{user.name}</option>)}
                    </select>
                </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black text-green-700 uppercase flex items-center gap-2 border-b border-green-50 pb-2 tracking-widest"><MapPin size={16} /> Endereço</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest">Endereço Completo</label>
                    <input name="address" value={formData.address} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="Rua, Número, Bairro" />
                </div>
                <div>
                     <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest">Cidade</label>
                    <input name="city" value={formData.city} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="Cidade" />
                </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black text-green-700 uppercase flex items-center gap-2 border-b border-green-50 pb-2 tracking-widest"><User size={16} /> Decisores e Atendimento</h3>
            <div className="bg-green-50/20 p-5 rounded-3xl border border-green-50 shadow-sm space-y-6">
                <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-green-800 uppercase tracking-widest">{leadType === 'SCHOOL' ? 'Coordenação / RH (Quem Decide)' : 'Responsável RH / Eventos'}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest">Nome Responsável</label>
                            <input name="coordinatorName" value={formData.coordinatorName} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white shadow-sm transition font-medium" placeholder="Nome Completo" />
                        </div>
                         <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Cake size={12}/> Aniversário (Dia/Mês)</label>
                            <input name="coordinatorBirthday" value={formData.coordinatorBirthday} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white shadow-sm transition font-medium" placeholder="Ex: 15/04" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Phone size={12}/> Celular Responsável</label>
                            <input name="coordinatorPhone" value={formData.coordinatorPhone} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white shadow-sm transition font-medium" placeholder="(00) 00000-0000" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex justify-between tracking-widest">
                                <span>Emails Responsável</span>
                                <span className="text-green-600 font-normal lowercase hidden sm:inline">separe por vírgula</span>
                            </label>
                            <input name="coordinatorEmail" value={formData.coordinatorEmail} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white shadow-sm transition font-medium text-xs" placeholder="email1@escola.com, ..." />
                        </div>
                    </div>
                </div>

                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 shadow-inner space-y-4">
                    <h4 className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Primeiro Contato (Quem Atendeu)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest">Nome de quem atendeu</label>
                            <input name="firstContactName" value={formData.firstContactName} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white shadow-sm transition" placeholder="Ex: Secretária Joana" />
                        </div>
                         <div className="md:col-span-2">
                            <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Info size={12} /> Observação sobre o atendimento</label>
                            <textarea name="firstContactObservation" value={formData.firstContactObservation} onChange={handleChange} rows={2} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-xs font-medium bg-white shadow-sm transition" placeholder="O que a pessoa disse? (Ex: Diretora só chega à tarde, foi muito simpática, etc.)" />
                        </div>
                    </div>
                </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black text-green-700 uppercase flex items-center gap-2 border-b border-green-50 pb-2 tracking-widest"><Users size={16} /> Potencial e Dados</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest">Origem (Fonte)</label>
                    <input name="source" value={formData.source} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="Ex: Indicação, Google, Evento" />
                </div>
                <div>
                     <label className="block text-[10px] font-black text-gray-800 uppercase mb-1 tracking-widest">{leadType === 'SCHOOL' ? 'Potencial de Alunos (Pax)' : 'Potencial de Funcionários (Pax)'}</label>
                    <input type="number" name="numberOfStudents" value={formData.numberOfStudents} onChange={handleChange} className="w-full p-3 md:p-2 border border-green-100 bg-green-50/30 rounded-xl focus:ring-2 focus:ring-green-500 outline-none font-bold" placeholder="0" />
                </div>
                <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-1 tracking-widest">Valor Total Estimado (Ano)</label>
                    {availableUsers.find(u => u.name === currentUser?.name)?.role === 'ADMIN' ? (
                        <input type="number" name="value" value={formData.value} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm font-bold text-gray-700" placeholder="0" />
                    ) : (
                         <div className="w-full p-3 md:p-2 border border-gray-100 bg-gray-50 rounded-xl text-gray-400 text-[10px] font-bold flex items-center gap-2 cursor-not-allowed uppercase"><Lock size={12} /> Acesso Restrito</div>
                    )}
                </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col md:flex-row justify-between gap-4 sticky bottom-0 bg-white border-t border-gray-100 py-4 items-center">
            {!leadToEdit && (
                <button type="button" onClick={handleSaveAndAddSector} className="w-full md:w-auto text-[10px] font-black text-green-700 uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-green-50 px-4 py-3 rounded-2xl transition border border-green-100 shadow-sm">
                    <Copy size={16} /> Salvar e Novo Setor
                </button>
            )}
            <div className="flex gap-3 w-full md:w-auto">
                <button type="button" onClick={onClose} className="flex-1 md:flex-none px-6 py-3 text-xs font-black uppercase text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-2xl transition tracking-widest">Cancelar</button>
                <button type="submit" className="flex-1 md:flex-none px-8 py-3 text-xs font-black uppercase text-white bg-green-600 hover:bg-green-700 rounded-2xl transition shadow-xl shadow-green-900/10 flex items-center justify-center gap-2 tracking-widest transform active:scale-95"><Save size={18} /> {leadToEdit ? 'Atualizar Lead' : 'Salvar'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewLeadModal;