
import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { PipelineStage, Task } from '../types';
import { Lock, Cake, Calendar, CheckCircle2, Trash2, Filter, X, User as UserIcon, ListTodo, Building, Clock } from 'lucide-react';

const BRAND_GREEN = '#325920';
const BRAND_ORANGE = '#f08223';
const COLORS = [BRAND_GREEN, BRAND_ORANGE, '#528a44', '#f49d36', '#29481a', '#d46618'];

interface DashboardProps {
    onNavigate?: (page: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { leads, getAllContacts, currentUser, setSelectedLeadId, deleteTask, updateTask, availableUsers } = useCRM();
  const isAdmin = currentUser?.role === 'ADMIN';
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [showTaskCentral, setShowTaskCentral] = useState(false);
  const [taskFilter, setTaskFilter] = useState<string>('ALL');

  const [year, month] = selectedMonth.split('-');
  const displayDate = `${month}/${year}`;

  const allContacts = getAllContacts();
  const today = new Date();
  const todayDayMonth = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`;
  
  const birthdaysToday = [
      ...leads.filter(l => l.coordinatorBirthday === todayDayMonth).map(l => ({ name: l.coordinatorName, role: 'Coordenador', company: l.company })),
      ...allContacts.filter(c => c.birthday === todayDayMonth).map(c => ({ name: c.name, role: c.role, company: c.schools?.[0]?.schoolName || 'Avulso' }))
  ];

  const filteredLeads = leads.filter(l => l.registrationDate.startsWith(selectedMonth));
  
  const funnelData = Object.values(PipelineStage).map(stage => {
    return {
      name: stage,
      count: filteredLeads.filter(l => l.stage === stage).length,
      value: filteredLeads.filter(l => l.stage === stage).reduce((acc, curr) => acc + (curr.value || 0), 0)
    };
  });

  const totalValue = filteredLeads.reduce((acc, curr) => acc + (curr.value || 0), 0);
  const totalLeads = filteredLeads.length;

  const allTasks = leads.flatMap(l => (l.tasks || []).map(t => ({...t, leadId: l.id, leadName: l.name})));
  const pendingTasks = allTasks.filter(t => !t.completed);
  
  const filteredTasksCentral = pendingTasks
    .filter(t => taskFilter === 'ALL' || t.assignedTo === taskFilter)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const handleLeadClick = (leadId: string) => {
      setSelectedLeadId(leadId);
      setShowTaskCentral(false);
  };

  const handleCompleteTask = (e: React.MouseEvent, leadId: string, taskId: string) => {
      e.stopPropagation();
      deleteTask(leadId, taskId);
  };

  const handleDeleteTaskDefinitively = (leadId: string, taskId: string) => {
      if (window.confirm("Deseja apagar esta tarefa definitivamente?")) {
          deleteTask(leadId, taskId);
      }
  };

  const handleUpdateTaskDate = (leadId: string, taskId: string, newDate: string) => {
      updateTask(leadId, taskId, { dueDate: newDate });
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-gray-50 min-h-screen animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 tracking-tight">Dashboard Geral</h2>
            <p className="text-gray-500 font-medium">Gestão Comercial Inteligente Patitour</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white p-2 px-4 rounded-xl border border-gray-200 shadow-sm ring-4 ring-gray-100/50">
            <Calendar size={18} className="text-green-600" />
            <input 
                type="month" 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="outline-none text-sm font-bold text-gray-700 bg-transparent"
            />
        </div>
      </header>

      {birthdaysToday.length > 0 && (
          <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-4 shadow-xl shadow-pink-500/10 text-white flex items-center gap-4 animate-in slide-in-from-top-4 duration-500">
              <div className="bg-white/20 p-3 rounded-full">
                  <Cake size={28} />
              </div>
              <div className="flex-1">
                  <h3 className="font-black text-lg uppercase tracking-tight">Aniversariantes do Dia! 🎂</h3>
                  <p className="text-sm text-pink-100 font-medium">Dia de celebrar e fidelizar:</p>
                  <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm font-black">
                      {birthdaysToday.map((b, idx) => (
                          <li key={idx} className="bg-white/10 px-2 py-0.5 rounded-lg border border-white/20">• {b.name} ({b.company})</li>
                      ))}
                  </ul>
              </div>
          </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                <Lock size={64} className="text-green-800" />
            </div>
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Propostas em {displayDate}</h3>
            {isAdmin ? (
                 <p className="text-3xl font-black mt-2 tracking-tighter" style={{ color: BRAND_GREEN }}>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalValue)}
                </p>
            ) : (
                <div className="mt-2 flex items-center gap-2 text-gray-300">
                    <Lock size={24} />
                    <span className="text-xl font-mono font-bold">R$ •••••••</span>
                </div>
            )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                <Building size={64} className="text-gray-800" />
            </div>
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Leads Criados em {displayDate}</h3>
            <p className="text-3xl font-black text-gray-800 mt-2 tracking-tighter">{totalLeads}</p>
        </div>
        
        <button 
            onClick={() => setShowTaskCentral(true)}
            className="bg-white p-6 rounded-2xl shadow-xl border border-orange-100 hover:border-orange-500 hover:shadow-orange-500/10 transition-all group text-left relative overflow-hidden ring-4 ring-orange-50"
        >
            <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition group-hover:scale-110 group-hover:rotate-6">
                <ListTodo size={80} className="text-orange-500" />
            </div>
            <h3 className="text-[10px] font-black text-gray-400 uppercase flex items-center gap-2 tracking-widest">
                Tarefas Pendentes <span className="bg-orange-500 text-white px-2 rounded-full text-[10px] font-black">{pendingTasks.length}</span>
            </h3>
            <p className="text-3xl font-black mt-2 tracking-tighter" style={{ color: BRAND_ORANGE }}>Gestão de Ações</p>
            <span className="text-[10px] text-orange-400 font-bold uppercase mt-1 block group-hover:translate-x-1 transition-transform">Clique para organizar sua equipe →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[400px] md:h-[500px]">
            <h3 className="text-sm font-black text-gray-800 mb-6 flex justify-between uppercase tracking-widest">
                Pipeline Financeiro ({displayDate})
                {!isAdmin && <span className="text-[10px] text-gray-400 flex items-center gap-1 font-bold"><Lock size={12}/> BLOQUEADO</span>}
            </h3>
            {isAdmin ? (
                <ResponsiveContainer width="100%" height="90%">
                    <BarChart data={funnelData} layout="vertical" margin={{ top: 20, right: 40, left: 20, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={140} tick={{fontSize: 10, fontWeight: 700, fill: '#4b5563'}} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            formatter={(v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v))} 
                        />
                        <Bar dataKey="value" fill={BRAND_ORANGE} radius={[0, 8, 8, 0]} barSize={24} />
                    </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="h-[80%] flex items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <p className="text-gray-400 text-sm flex flex-col items-center text-center font-bold px-10">
                        <Lock className="mb-3 text-gray-200" size={48}/>
                        Dados financeiros restritos à diretoria.
                    </p>
                </div>
            )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[400px] md:h-[500px]">
            <h3 className="text-sm font-black text-gray-800 mb-6 uppercase tracking-widest">Volume por Estágio ({displayDate})</h3>
            <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                    <Pie data={funnelData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={8} dataKey="count" cornerRadius={4}>
                        {funnelData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative group">
        <h3 className="text-sm font-black text-gray-800 mb-4 uppercase tracking-widest">Ações Críticas (Próximos Dias)</h3>
        <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[600px]">
                <thead>
                    <tr className="border-b border-gray-100 text-[10px] text-gray-400 uppercase font-black tracking-widest">
                        <th className="py-3 px-2">Tarefa</th>
                        <th className="py-3 px-2">Instituição</th>
                        <th className="py-3 px-2">Responsável</th>
                        <th className="py-3 px-2">Vencimento</th>
                        <th className="py-3 px-2 text-right">Ação</th>
                    </tr>
                </thead>
                <tbody>
                    {pendingTasks.slice(0, 5).length > 0 ? pendingTasks.slice(0, 5).map(task => (
                        <tr key={task.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors group/row">
                            <td className="py-4 px-2 text-xs font-bold text-gray-700">{task.description}</td>
                            <td className="py-4 px-2 text-xs">
                                <button 
                                    onClick={() => handleLeadClick(task.leadId!)}
                                    className="hover:underline text-left font-black flex items-center gap-1.5" 
                                    style={{ color: BRAND_GREEN }}
                                >
                                    <Building size={12} /> {task.leadName}
                                </button>
                            </td>
                            <td className="py-4 px-2 text-[10px] text-gray-500">
                                <span className="bg-gray-100 px-2 py-1 rounded-lg font-black uppercase">{availableUsers.find(u => u.id === task.assignedTo)?.name || '...'}</span>
                            </td>
                            <td className="py-4 px-2 text-[10px] font-black text-gray-500 flex items-center gap-1.5">
                                <Clock size={12} className={new Date(task.dueDate) < new Date() ? 'text-red-500' : 'text-orange-400'} />
                                {task.dueDate.split('-').reverse().join('/')}
                            </td>
                            <td className="py-4 px-2 text-right">
                                <button 
                                    onClick={(e) => handleCompleteTask(e, task.leadId!, task.id)}
                                    className="inline-flex items-center gap-1 text-[10px] bg-green-50 text-green-700 px-3 py-1.5 rounded-xl hover:bg-green-600 hover:text-white transition-all font-black uppercase tracking-tighter shadow-sm border border-green-100"
                                >
                                    <CheckCircle2 size={12} /> OK
                                </button>
                            </td>
                        </tr>
                    )) : (
                        <tr><td colSpan={5} className="py-10 text-center text-gray-400 italic font-medium">Não há tarefas urgentes pendentes. Parabéns! 🎉</td></tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {showTaskCentral && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-0 md:p-6 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
              <div className="bg-white md:rounded-3xl shadow-2xl w-full max-w-5xl h-full md:h-auto md:max-h-[90vh] overflow-hidden flex flex-col border border-white/20">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0 sticky top-0 z-10">
                      <div className="flex items-center gap-3">
                          <div className="bg-orange-500 p-2.5 rounded-2xl text-white shadow-lg shadow-orange-500/30">
                            <ListTodo size={24} />
                          </div>
                          <div>
                            <h2 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Central de Operações Patitour</h2>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Organize o futuro comercial da equipe</p>
                          </div>
                      </div>
                      <button onClick={() => setShowTaskCentral(false)} className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full transition shadow-inner">
                          <X size={20} />
                      </button>
                  </div>

                  <div className="p-4 bg-white border-b border-gray-50 flex flex-col md:flex-row gap-4 items-center shrink-0">
                      <div className="flex items-center gap-2 w-full md:w-auto">
                          <span className="text-[10px] font-black text-gray-400 uppercase whitespace-nowrap px-2"><Filter size={12} className="inline mr-1" /> Filtro Equipe:</span>
                          <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
                              <button 
                                onClick={() => setTaskFilter('ALL')}
                                className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${taskFilter === 'ALL' ? 'bg-orange-500 text-white border-orange-600 shadow-lg shadow-orange-500/20' : 'bg-gray-50 text-gray-400 hover:bg-gray-100 border-gray-200'}`}
                              >
                                Todos
                              </button>
                              {availableUsers.map(user => (
                                  <button 
                                    key={user.id}
                                    onClick={() => setTaskFilter(user.id)}
                                    className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${taskFilter === user.id ? 'bg-orange-500 text-white border-orange-600 shadow-lg shadow-orange-500/20' : 'bg-gray-50 text-gray-400 hover:bg-gray-100 border-gray-200'}`}
                                  >
                                    {user.name}
                                  </button>
                              ))}
                          </div>
                      </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-white space-y-4">
                      {filteredTasksCentral.length === 0 ? (
                          <div className="text-center py-20 text-gray-300 italic flex flex-col items-center gap-4">
                              <div className="p-6 bg-gray-50 rounded-full"><ListTodo size={64} className="opacity-10" /></div>
                              <p className="font-bold text-gray-400">Nenhuma tarefa pendente encontrada para este filtro.</p>
                          </div>
                      ) : (
                          <div className="grid grid-cols-1 gap-4">
                              {filteredTasksCentral.map(task => (
                                  <div key={task.id} className="bg-gray-50 border border-gray-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-xl hover:bg-white hover:border-orange-200 transition-all group relative overflow-hidden">
                                      <div className="flex-1 space-y-2 pr-8">
                                          <div className="flex items-center gap-2">
                                              <span className={`w-3 h-3 rounded-full shadow-sm ${new Date(task.dueDate) < new Date() ? 'bg-red-500 animate-pulse' : 'bg-orange-400'}`} />
                                              <h4 className="font-black text-gray-800 text-sm leading-tight">{task.description}</h4>
                                          </div>
                                          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                                              <button 
                                                onClick={() => handleLeadClick(task.leadId!)}
                                                className="text-[10px] font-black text-green-700 hover:text-green-800 hover:underline uppercase flex items-center gap-1.5 bg-green-50 px-2 py-1 rounded-lg border border-green-100"
                                              >
                                                  <Building size={12} /> {task.leadName}
                                              </button>
                                              <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-black uppercase bg-white px-2 py-1 rounded-lg border border-gray-100 shadow-sm">
                                                  <UserIcon size={12} /> {availableUsers.find(u => u.id === task.assignedTo)?.name || 'Equipe'}
                                              </div>
                                          </div>
                                      </div>
                                      
                                      <div className="flex items-center gap-4 shrink-0 border-t md:border-t-0 md:border-l border-gray-200 pt-4 md:pt-0 md:pl-6">
                                          <div className="flex flex-col items-end">
                                              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 flex items-center gap-1"><Calendar size={10} /> Data Limite</label>
                                              <input 
                                                type="date" 
                                                value={task.dueDate} 
                                                onChange={(e) => handleUpdateTaskDate(task.leadId!, task.id, e.target.value)}
                                                className="text-xs font-black bg-white border border-gray-200 px-3 py-2 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 shadow-inner transition-all w-36"
                                              />
                                          </div>
                                          <div className="flex items-center gap-2">
                                              <button 
                                                onClick={(e) => handleCompleteTask(e, task.leadId!, task.id)}
                                                className="bg-green-600 text-white p-3 rounded-2xl hover:bg-green-700 shadow-xl shadow-green-600/20 transition-all transform active:scale-90"
                                                title="Marcar como Concluída"
                                              >
                                                  <CheckCircle2 size={20} />
                                              </button>
                                              <button 
                                                onClick={() => handleDeleteTaskDefinitively(task.leadId!, task.id)}
                                                className="bg-white text-red-400 border border-gray-100 p-3 rounded-2xl hover:text-red-600 hover:bg-red-50 transition-all transform active:scale-90 shadow-sm"
                                                title="Excluir Definitivamente"
                                              >
                                                  <Trash2 size={20} />
                                              </button>
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
