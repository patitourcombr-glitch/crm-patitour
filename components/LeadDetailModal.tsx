
import React, { useState, useEffect, useMemo } from 'react';
import { Lead, Interaction, Task, LeadTemperature } from '../types';
import { X, Send, Sparkles, BrainCircuit, CheckSquare, MessageSquare, MapPin, Building, User, Pencil, MessageCircle, Cake, Clock, FileText, Mail, Phone, CheckCircle2, Trash2, Calendar as CalendarIcon, History, ListTodo } from 'lucide-react';
import { analyzeSentiment, summarizeHistory, suggestNextAction, generateTasksFromNote } from '../services/geminiService';
import { useCRM } from '../context/CRMContext';
import NewLeadModal from './NewLeadModal';

interface LeadDetailModalProps {
  lead: Lead;
  onClose: () => void;
}

const getTemperatureBadgeStyle = (temp?: LeadTemperature) => {
    switch (temp) {
        case 'FOGOOOOOO': return 'bg-red-700 text-white border-red-800';
        case 'QUENTE': return 'bg-amber-800 text-white border-amber-900';
        case 'MORNO': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'FRIO': return 'bg-purple-100 text-purple-800 border-purple-200';
        case 'FROZEN': return 'bg-slate-200 text-slate-700 border-slate-300';
        case 'CAI FORA, NÃO LIGAR MAIS': return 'bg-indigo-900 text-white border-indigo-950';
        default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
};

const LeadDetailModal: React.FC<LeadDetailModalProps> = ({ lead, onClose }) => {
  const { updateLead, addInteraction, deleteInteraction, addTask, deleteTask, currentUser, availableUsers } = useCRM();

  // Estados de UI
  const [activeTab, setActiveTab] = useState<'NOTES' | 'TASKS'>('NOTES');
  const [newNote, setNewNote] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskDate, setNewTaskDate] = useState(new Date().toISOString().split('T')[0]);
  const [assignTaskTo, setAssignTaskTo] = useState<string>(currentUser?.id || '');
  
  // Estados de Processamento
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // UI Otimista: Mantemos uma lista local de interações que inclui as que estão sendo enviadas
  const [pendingInteractions, setPendingInteractions] = useState<Interaction[]>([]);

  const allInteractions = useMemo(() => {
    const combined = [...(lead.interactions || []), ...pendingInteractions];
    return combined.sort((a, b) => new Date(b.id === a.id ? 0 : a.date).getTime() - new Date(b.date).getTime());
  }, [lead.interactions, pendingInteractions]);

  const formatDate = (dateString?: string) => {
      if (!dateString) return '-';
      const cleanDate = dateString.includes('T') ? dateString.split('T')[0] : dateString;
      const parts = cleanDate.split('-');
      if (parts.length === 3) {
          const [year, month, day] = parts;
          return `${day}/${month}/${year}`;
      }
      return dateString;
  };

  const handleAddNote = async () => {
    const noteContent = newNote.trim();
    if (!noteContent) return;
    
    // 1. UI OTIMISTA: Adiciona imediatamente à lista local
    const optimisticInteraction: Interaction = {
      id: `temp-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type: 'Note',
      content: noteContent,
      sentiment: 'Neutral',
      createdBy: currentUser?.name || 'Usuário'
    };
    
    setPendingInteractions(prev => [optimisticInteraction, ...prev]);
    setNewNote('');
    
    // 2. PROCESSAMENTO EM BACKGROUND: Não bloqueia a UI principal
    try {
        // Disparamos o processamento de IA em background
        processNoteWithAI(noteContent);
    } catch (error) {
        console.error("Erro ao processar nota:", error);
    }
  };

  const processNoteWithAI = async (content: string) => {
    setIsProcessingAI(true);
    try {
        let sentimentResult = 'Neutral';
        let extractedTasks: any[] = [];
        
        // Chamadas de IA
        const [analysis, tasks] = await Promise.all([
            analyzeSentiment(content).catch(() => ({ sentiment: 'Neutral' })),
            generateTasksFromNote(content).catch(() => [])
        ]);
        
        sentimentResult = analysis?.sentiment || 'Neutral';
        extractedTasks = tasks || [];

        const finalInteraction: Interaction = {
          id: Date.now().toString(),
          date: new Date().toISOString().split('T')[0],
          type: 'Note',
          content: content,
          sentiment: (sentimentResult as any) || 'Neutral',
          createdBy: currentUser?.name || 'Usuário'
        };

        // Salva oficialmente
        addInteraction(lead.id, finalInteraction);
        
        // Remove da lista pendente
        setPendingInteractions(prev => prev.filter(i => !i.id.startsWith('temp-')));

        // Se a IA extraiu tarefas, adiciona elas
        if (extractedTasks.length > 0) {
            extractedTasks.forEach(t => {
                const task: Task = {
                    id: (Date.now() + Math.random()).toString(),
                    description: t.description,
                    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                    completed: false,
                    assignedTo: currentUser?.id
                };
                addTask(lead.id, task);
            });
        }

        // Auto-update do resumo e sugestão após nova nota importante
        handleSuggestAction();
    } finally {
        setIsProcessingAI(false);
    }
  };

  const handleAddTaskDirectly = () => {
    if (!newTaskDesc.trim()) return;

    const task: Task = {
        id: Date.now().toString(),
        description: newTaskDesc.trim(),
        dueDate: newTaskDate,
        completed: false,
        assignedTo: assignTaskTo
    };
    
    addTask(lead.id, task);
    setNewTaskDesc('');
    // Feedback visual de sucesso ou mudança de aba opcional
    // setActiveTab('NOTES'); 
  };

  const setQuickDate = (days: number) => {
      const date = new Date();
      date.setDate(date.getDate() + days);
      setNewTaskDate(date.toISOString().split('T')[0]);
  };

  const handleDeleteInteraction = (id: string) => {
      if (window.confirm("Deseja realmente apagar esta nota?")) {
          deleteInteraction(lead.id, id);
      }
  };

  const handleSummarize = async () => {
    setIsSummarizing(true);
    try {
        const summary = await summarizeHistory(lead.interactions || []);
        updateLead(lead.id, { aiSummary: summary });
    } finally {
        setIsSummarizing(false);
    }
  };

  const handleSuggestAction = async () => {
    setIsSuggesting(true);
    try {
        const lastNote = (lead.interactions || []).length > 0 ? lead.interactions[lead.interactions.length - 1].content : '';
        const suggestion = await suggestNextAction(lead.stage, lead.interactions || [], lastNote);
        updateLead(lead.id, { nextSuggestedAction: suggestion });
    } finally {
        setIsSuggesting(false);
    }
  };

  const coordinatorEmails = lead.coordinatorEmail ? lead.coordinatorEmail.split(',').map(e => e.trim()) : [];

  if (showEditModal) {
      return <NewLeadModal leadToEdit={lead} onClose={() => setShowEditModal(false)} />;
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-0 md:p-4">
      <div className="bg-white md:rounded-2xl shadow-2xl w-full max-w-6xl h-full md:h-auto md:max-h-[95vh] overflow-hidden flex flex-col border border-white/20 animate-in zoom-in-95 duration-200">
        
        {/* Header simplificado e elegante */}
        <div className="p-4 md:p-6 border-b border-gray-100 flex justify-between items-start bg-gray-50/80 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <div className="flex-1 pr-2">
             <div className="flex flex-col md:flex-row md:justify-between md:items-start md:mr-8 gap-2">
                 <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h2 className="text-xl md:text-2xl font-black text-gray-800 leading-tight tracking-tight">{lead.name}</h2>
                        <button onClick={() => setShowEditModal(true)} className="p-1.5 hover:bg-white rounded-full text-gray-400 hover:text-green-600 transition shadow-sm border border-transparent hover:border-gray-100" title="Editar Cadastro">
                            <Pencil size={18} />
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold border shadow-sm ${getTemperatureBadgeStyle(lead.temperature)}`}>
                            {lead.temperature || 'SEM TEMP.'}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold shadow-sm ${lead.stage === 'Fechado Ganho' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-patiyellow-100 text-yellow-800 border-patiyellow-200'}`}>
                            {lead.stage}
                        </span>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4 text-xs md:text-sm text-gray-500 font-medium">
                        <span className="flex items-center gap-1.5"><Building size={14} className="text-gray-400"/> {lead.company}</span>
                        {lead.city && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-gray-400"/> {lead.city}</span>}
                    </div>
                 </div>
                 {lead.salesRepresentative && (
                     <div className="text-left md:text-right mt-2 md:mt-0 p-2 bg-green-50 rounded-lg border border-green-100">
                         <span className="text-[10px] text-gray-400 uppercase font-black">Captado por:</span>
                         <p className="text-xs md:text-sm font-bold text-green-700">{lead.salesRepresentative}</p>
                     </div>
                 )}
             </div>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full transition shadow-inner">
            <X size={24} className="text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-auto flex flex-col md:flex-row bg-white">
            {/* Coluna Esquerda: Informações Estáticas e IA */}
            <div className="w-full md:w-5/12 border-b md:border-b-0 md:border-r border-gray-100 p-4 md:p-6 bg-white space-y-6 overflow-y-auto">
                <div className="bg-indigo-50 rounded-2xl p-4 border border-indigo-100 shadow-sm relative overflow-hidden">
                    <div className="flex items-center gap-2 text-indigo-800 font-black mb-3 text-sm">
                        <Sparkles size={18} className="text-indigo-600" />
                        <span>Inteligência Patitour AI</span>
                    </div>
                    <div className="space-y-3">
                         <div className="bg-white p-3 rounded-xl border border-indigo-100 shadow-sm relative">
                            {isSuggesting && <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl"><div className="w-4 h-4 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" /></div>}
                            <h4 className="text-[10px] font-black text-gray-400 uppercase mb-1 tracking-widest">Próxima Ação Sugerida</h4>
                            <p className="text-sm text-gray-700 italic leading-snug font-medium">
                                {lead.nextSuggestedAction || "Nenhuma sugestão ainda."}
                            </p>
                            <button onClick={handleSuggestAction} disabled={isSuggesting} className="mt-2 text-[10px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 p-1 uppercase tracking-tighter">
                                <BrainCircuit size={12} /> Atualizar Sugestão
                            </button>
                        </div>
                        {lead.aiSummary && (
                            <div className="bg-white p-3 rounded-xl border border-indigo-50 shadow-sm relative">
                                {isSummarizing && <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl"><div className="w-4 h-4 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" /></div>}
                                <h4 className="text-[10px] font-black text-gray-400 uppercase mb-1 tracking-widest">Resumo do Perfil</h4>
                                <p className="text-[11px] text-gray-600 leading-relaxed font-medium">"{lead.aiSummary}"</p>
                                <button onClick={handleSummarize} disabled={isSummarizing} className="mt-2 text-[10px] text-indigo-400 hover:text-indigo-600 font-bold flex items-center gap-1 p-1 uppercase tracking-tighter">
                                    <History size={12} /> Novo Resumo
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-green-50 p-4 rounded-2xl border border-green-100 flex justify-between items-center shadow-sm">
                    <div>
                        <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">Potencial (Pax)</span>
                        <p className="text-2xl font-black text-green-800">{lead.numberOfStudents || 0} <span className="text-sm font-normal text-green-600">alunos</span></p>
                    </div>
                    <div className="text-right">
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Valor Estimado</span>
                        <p className="text-lg font-black text-gray-800">
                          {lead.value > 0 ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(lead.value) : '--'}
                        </p>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <h4 className="text-[10px] font-black text-gray-500 uppercase mb-3 flex items-center gap-1.5 tracking-widest">
                        <FileText size={14} className="text-gray-400" /> Histórico de Roteiros
                    </h4>
                    <textarea 
                        className="w-full text-xs p-3 border border-gray-100 rounded-xl bg-gray-50 h-24 focus:ring-2 focus:ring-green-500 outline-none resize-none shadow-inner transition font-medium"
                        placeholder="Ex: 12/Mai - Sítio (40 alunos)"
                        value={lead.closedProjects || ''}
                        onChange={(e) => updateLead(lead.id, { closedProjects: e.target.value })}
                    />
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 shadow-sm">
                    <h4 className="text-[10px] font-black text-gray-500 uppercase mb-3 flex items-center gap-1.5 tracking-widest">
                        <User size={14} className="text-gray-400" /> Decisores e Contatos
                    </h4>
                    <div className="space-y-3">
                        <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                            <div className="flex justify-between items-start mb-1">
                                <label className="text-[10px] text-green-600 font-black uppercase tracking-widest">COORDENAÇÃO / RH</label>
                                {lead.coordinatorBirthday && (
                                    <span className="text-[10px] text-pink-600 font-bold flex items-center gap-1 bg-pink-50 px-2 py-0.5 rounded-full border border-pink-100">
                                        <Cake size={10} /> {lead.coordinatorBirthday}
                                    </span>
                                )}
                            </div>
                            <p className="text-sm font-bold text-gray-800 leading-tight">{lead.coordinatorName || "Não informado"}</p>
                            <div className="mt-2 space-y-1.5">
                                {coordinatorEmails.map((email, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-[10px] text-gray-600 break-all font-medium">
                                        <Mail size={12} className="text-gray-400 shrink-0"/> {email}
                                    </div>
                                ))}
                                {lead.coordinatorPhone && (
                                    <div className="flex items-center gap-2 text-[10px] text-gray-600 font-medium">
                                        <Phone size={12} className="text-gray-400 shrink-0"/> {lead.coordinatorPhone}
                                    </div>
                                )}
                                {lead.whatsapp && (
                                    <div className="flex items-center gap-2 text-[10px] text-green-700 font-bold pt-2 border-t border-gray-100 mt-2">
                                        <MessageCircle size={12} className="shrink-0" /> {lead.whatsapp} 
                                        {lead.prefersWhatsapp && <span className="bg-green-100 px-1.5 rounded-md border border-green-200">Wpp</span>}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-3">Tarefas Pendentes</label>
                     <ul className="space-y-2">
                        {(lead.tasks || []).filter(t => !t.completed).length === 0 && <p className="text-xs text-gray-400 italic">Nenhuma tarefa ativa.</p>}
                        {(lead.tasks || []).filter(t => !t.completed).map(task => (
                            <li key={task.id} className="group flex flex-col gap-1 text-xs text-gray-700 bg-yellow-50/50 border border-yellow-100 p-2.5 rounded-xl shadow-sm relative transition hover:shadow-md">
                                <div className="flex items-center gap-2 font-medium pr-8">
                                    <CheckSquare size={14} className="text-yellow-600 shrink-0" />
                                    <span>{task.description}</span>
                                </div>
                                <div className="text-[10px] text-gray-400 ml-5 flex justify-between items-center">
                                    <span>Vence: <b className="text-gray-600">{formatDate(task.dueDate)}</b></span>
                                    <span className="font-bold text-gray-500 uppercase">{availableUsers.find(u => u.id === task.assignedTo)?.name || '...'}</span>
                                </div>
                                <button 
                                    onClick={() => deleteTask(lead.id, task.id)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white rounded-full text-green-600 shadow-md border border-green-100 opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                                    title="Concluir Tarefa"
                                >
                                    <CheckCircle2 size={18} />
                                </button>
                            </li>
                        ))}
                     </ul>
                </div>
            </div>

            {/* Coluna Direita: Linha do Tempo e Interação */}
            <div className="w-full md:w-7/12 p-4 md:p-6 bg-gray-50 flex flex-col min-h-[500px] overflow-hidden">
                <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-3 shrink-0">
                    <h3 className="font-black text-gray-700 text-sm uppercase tracking-widest">Linha do Tempo</h3>
                    <div className="flex items-center gap-2">
                        {isProcessingAI && <span className="text-[10px] text-indigo-500 font-bold animate-pulse">IA Processando...</span>}
                    </div>
                </div>

                {/* Timeline com Scroll Independente */}
                <div className="flex-1 space-y-4 pr-1 mb-6 overflow-y-auto">
                    {allInteractions.length === 0 && (
                        <div className="text-center py-20 text-gray-300 flex flex-col items-center gap-2 italic">
                            <MessageSquare size={48} className="opacity-10 mb-2" />
                            Nenhuma interação registrada.
                        </div>
                    )}
                    {allInteractions.map((interaction) => (
                        <div key={interaction.id} className={`bg-white p-4 rounded-2xl shadow-sm border border-gray-100 animate-in slide-in-from-bottom-2 duration-300 group relative ${interaction.id.startsWith('temp-') ? 'opacity-60 border-dashed' : ''}`}>
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded-full shadow-sm 
                                        ${interaction.type === 'Call' ? 'bg-green-100 text-green-700' : 
                                          interaction.type === 'Email' ? 'bg-blue-100 text-blue-700' :
                                          interaction.type === 'Meeting' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                                        <MessageSquare size={14} />
                                    </div>
                                    <span className="font-bold text-xs text-gray-700">{interaction.type}</span>
                                    <span className="text-[10px] text-gray-400 font-medium">
                                        {formatDate(interaction.date)} • {interaction.createdBy || 'Sistema'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {interaction.sentiment && (
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black border uppercase shadow-sm
                                            ${interaction.sentiment === 'Positive' ? 'bg-green-50 text-green-700 border-green-100' :
                                              interaction.sentiment === 'Negative' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                                            {interaction.sentiment === 'Positive' ? 'Positivo' : interaction.sentiment === 'Negative' ? 'Negativo' : 'Neutro'}
                                        </span>
                                    )}
                                    {!interaction.id.startsWith('temp-') && (
                                        <button 
                                            onClick={() => handleDeleteInteraction(interaction.id)}
                                            className="opacity-0 group-hover:opacity-100 p-1.5 text-red-400 hover:text-red-600 transition-all hover:bg-red-50 rounded-lg"
                                            title="Apagar Nota"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                            <p className="text-gray-600 text-sm whitespace-pre-wrap leading-relaxed font-medium">{interaction.content}</p>
                        </div>
                    ))}
                </div>

                {/* Área de Entrada: Separada em Abas para Fluidez */}
                <div className="bg-white rounded-3xl border border-gray-200 shadow-xl mt-auto ring-4 ring-gray-100/50 flex flex-col overflow-hidden shrink-0">
                    <div className="flex border-b border-gray-50 bg-gray-50/50">
                        <button 
                            onClick={() => setActiveTab('NOTES')}
                            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${activeTab === 'NOTES' ? 'bg-white text-green-700 shadow-[inset_0_-2px_0_0_#16a34a]' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <MessageCircle size={14} /> Anexar Nota
                        </button>
                        <button 
                            onClick={() => setActiveTab('TASKS')}
                            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${activeTab === 'TASKS' ? 'bg-white text-orange-600 shadow-[inset_0_-2px_0_0_#f08223]' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <ListTodo size={14} /> Agendar Tarefa
                        </button>
                    </div>

                    <div className="p-4">
                        {activeTab === 'NOTES' ? (
                            <div className="animate-in fade-in slide-in-from-left-2 duration-200">
                                <textarea 
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    placeholder="O que aconteceu hoje? Detalhes do contato..."
                                    className="w-full resize-none outline-none text-sm text-gray-800 placeholder-gray-400 font-medium leading-relaxed mb-4 h-24"
                                />
                                <div className="flex justify-end">
                                    <button 
                                        onClick={handleAddNote} 
                                        disabled={!newNote.trim()} 
                                        className="bg-green-600 text-white px-8 py-2.5 rounded-2xl transition hover:bg-green-700 disabled:opacity-40 flex items-center gap-2 shadow-lg shadow-green-900/10 font-black uppercase text-[11px] tracking-widest active:scale-95"
                                    >
                                        Registrar Nota <Send size={16} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-in fade-in slide-in-from-right-2 duration-200 space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">O que precisa ser feito?</label>
                                    <input 
                                        value={newTaskDesc}
                                        onChange={(e) => setNewTaskDesc(e.target.value)}
                                        placeholder="Ex: Cobrar retorno do email de roteiro"
                                        className="w-full outline-none text-sm text-gray-800 border-b border-gray-100 pb-2 font-bold placeholder:font-normal"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                                    <div>
                                        <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Responsável</label>
                                        <select 
                                            className="w-full text-xs font-bold p-2 bg-gray-50 border border-gray-200 rounded-xl outline-none text-gray-600 shadow-sm"
                                            value={assignTaskTo}
                                            onChange={(e) => setAssignTaskTo(e.target.value)}
                                        >
                                            {availableUsers.map(u => (
                                                <option key={u.id} value={u.id}>{u.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Data Limite</label>
                                        <div className="flex gap-1 overflow-x-auto pb-1">
                                            <button onClick={() => setQuickDate(1)} className="px-2 py-1 text-[8px] font-black bg-gray-100 text-gray-500 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition whitespace-nowrap">Amanhã</button>
                                            <button onClick={() => setQuickDate(3)} className="px-2 py-1 text-[8px] font-black bg-gray-100 text-gray-500 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition whitespace-nowrap">+3 Dias</button>
                                            <button onClick={() => setQuickDate(7)} className="px-2 py-1 text-[8px] font-black bg-gray-100 text-gray-500 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition whitespace-nowrap">1 Semana</button>
                                        </div>
                                        <div className="relative">
                                            <CalendarIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-400" />
                                            <input 
                                                type="date" 
                                                value={newTaskDate}
                                                onChange={(e) => setNewTaskDate(e.target.value)}
                                                className="w-full p-2 pl-9 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition text-xs font-bold bg-white"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end pt-2">
                                    <button 
                                        onClick={handleAddTaskDirectly} 
                                        disabled={!newTaskDesc.trim()} 
                                        className="bg-orange-500 text-white px-8 py-2.5 rounded-2xl transition hover:bg-orange-600 disabled:opacity-40 flex items-center gap-2 shadow-lg shadow-orange-900/10 font-black uppercase text-[11px] tracking-widest active:scale-95"
                                    >
                                        Criar Tarefa <CheckSquare size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailModal;
