import React, { useState, useEffect } from 'react';
import { useCRM } from '../context/CRMContext';
import { StandaloneContact, ContactRoleType, ContactSchoolLink } from '../types';
import { X, User, Phone, Mail, Building, Tag, Cake, Plus } from 'lucide-react';

interface NewContactModalProps {
  onClose: () => void;
  contactToEdit?: StandaloneContact | null;
}

const NewContactModal: React.FC<NewContactModalProps> = ({ onClose, contactToEdit }) => {
  const { addStandaloneContact, updateContact, leads } = useCRM();
  
  const [formData, setFormData] = useState<Partial<StandaloneContact>>({
    name: '', role: '', email: '', phone: '', birthday: '', type: 'CANAL / INFLUENCIADOR', notes: ''
  });

  const [schools, setSchools] = useState<ContactSchoolLink[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [manualSchoolName, setManualSchoolName] = useState<string>('');

  useEffect(() => {
    if (contactToEdit) {
      setFormData({ ...contactToEdit });
      if (contactToEdit.schools) setSchools(contactToEdit.schools);
    }
  }, [contactToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSchool = () => {
      let newLink: ContactSchoolLink | null = null;
      if (selectedLeadId) {
          const lead = leads.find(l => l.id === selectedLeadId);
          if (lead) newLink = { schoolName: lead.name, leadId: lead.id };
      } else if (manualSchoolName.trim()) {
          newLink = { schoolName: manualSchoolName.trim() };
      }
      if (newLink) {
          if (!schools.some(s => s.schoolName === newLink?.schoolName)) {
            setSchools(prev => [...prev, newLink!]);
          }
          setManualSchoolName('');
          setSelectedLeadId('');
      }
  };

  const handleRemoveSchool = (schoolName: string) => {
      setSchools(prev => prev.filter(s => s.schoolName !== schoolName));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactToEdit) {
        updateContact(contactToEdit.id, { ...formData, schools });
    } else {
        const newContact: StandaloneContact = {
            id: Date.now().toString(),
            name: formData.name || 'Sem Nome',
            role: formData.role || 'Professor(a)',
            email: formData.email || '',
            phone: formData.phone || '',
            birthday: formData.birthday || '',
            type: (formData.type as ContactRoleType) || 'CANAL / INFLUENCIADOR',
            notes: formData.notes || '',
            schools
        };
        addStandaloneContact(newContact);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-0 md:p-4">
      <div className="bg-white md:rounded-2xl shadow-2xl w-full max-w-lg h-full md:h-auto md:max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-4 md:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 backdrop-blur-sm shrink-0 sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-black text-gray-800 tracking-tight">{contactToEdit ? 'Editar Contato' : 'Novo Contato'}</h2>
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Agenda de Parceiros Patitour</p>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full transition shadow-inner"><X size={20} className="text-gray-600" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-4 overflow-y-auto flex-1 bg-white">
            <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest flex items-center gap-1"><User size={14}/> Nome Completo *</label>
                <input required name="name" value={formData.name} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="Nome do Professor/Parceiro" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest">Cargo / Disciplina</label>
                    <input name="role" value={formData.role} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="Ex: Coord. Pedagógica" />
                </div>
                <div>
                     <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Tag size={12}/> Influência</label>
                     <select name="type" value={formData.type} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-xs font-bold bg-white transition shadow-sm">
                        <option value="CANAL / INFLUENCIADOR">Canal / Influenciador</option>
                        <option value="DECISOR">Decisor (Assina)</option>
                     </select>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Phone size={12}/> WhatsApp</label>
                    <input name="phone" value={formData.phone} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition font-bold" placeholder="11 99999-9999" />
                </div>
                <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Cake size={12}/> Aniversário</label>
                    <input name="birthday" value={formData.birthday} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition font-bold" placeholder="DD/MM" />
                </div>
            </div>
             <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 flex items-center gap-1 tracking-widest"><Mail size={12}/> Email</label>
                <input name="email" value={formData.email} onChange={handleChange} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition" placeholder="email@parceiro.com" />
            </div>

            <div className="bg-green-50/50 p-4 rounded-3xl border border-green-100 shadow-sm">
                <label className="block text-[10px] font-black text-green-800 mb-2 flex items-center gap-1 tracking-widest uppercase"><Building size={14}/> Escolas Vinculadas</label>
                {schools.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {schools.map((school, idx) => (
                            <div key={idx} className="bg-white border border-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-2 shadow-sm uppercase tracking-tighter">
                                <span>{school.schoolName}</span>
                                <button type="button" onClick={() => handleRemoveSchool(school.schoolName)} className="text-red-300 hover:text-red-500 transition"><X size={12} /></button>
                            </div>
                        ))}
                    </div>
                )}
                <div className="flex gap-2 items-end">
                    <div className="flex-1 space-y-2">
                         <select value={selectedLeadId} onChange={(e) => { setSelectedLeadId(e.target.value); setManualSchoolName(''); }} className="w-full p-2 border border-green-100 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-xs font-bold bg-white transition shadow-sm">
                            <option value="">Selecione um Lead existente...</option>
                            {(leads || []).map(lead => <option key={lead.id} value={lead.id}>{lead.name}</option>)}
                        </select>
                        <input name="manualSchoolName" value={manualSchoolName} onChange={(e) => { setManualSchoolName(e.target.value); setSelectedLeadId(''); }} disabled={!!selectedLeadId} className="w-full p-2 border border-green-100 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-xs font-bold bg-white disabled:bg-gray-100 transition shadow-sm" placeholder="Ou digite o nome manualmente..." />
                    </div>
                    <button type="button" onClick={handleAddSchool} className="bg-green-600 text-white p-2.5 rounded-xl hover:bg-green-700 transition shadow-lg h-fit mb-0.5 transform active:scale-95"><Plus size={20} /></button>
                </div>
            </div>

            <div>
                <label className="block text-[10px] font-black text-gray-500 uppercase mb-1 tracking-widest">Observações</label>
                <textarea name="notes" value={formData.notes} onChange={handleChange} rows={2} className="w-full p-3 md:p-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-xs font-medium shadow-sm transition" placeholder="Detalhes extras..." />
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-gray-50 mt-4 sticky bottom-0 bg-white z-10">
                <button type="button" onClick={onClose} className="px-6 py-2 text-xs font-black uppercase text-gray-500 hover:text-gray-600 transition tracking-widest">Cancelar</button>
                <button type="submit" className="px-8 py-2 text-xs font-black uppercase text-white bg-green-600 hover:bg-green-700 rounded-2xl transition shadow-xl shadow-green-900/10 tracking-widest transform active:scale-95">Salvar</button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default NewContactModal;