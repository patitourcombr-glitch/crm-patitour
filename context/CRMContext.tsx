
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Lead, Interaction, Task, AssociatedContact, StandaloneContact, User, B2CSale } from '../types';
import { googleSheetsService } from '../services/googleSheetsService';

const AVAILABLE_USERS: User[] = [
  { id: 'u1', name: 'Patrícia', role: 'ADMIN', avatarInitials: 'PG', color: 'bg-green-600', pin: '1306' },
  { id: 'u2', name: 'Giceli', role: 'ADMIN', avatarInitials: 'GI', color: 'bg-patiorange-500', pin: '1306' },
  { id: 'u4', name: 'Talita', role: 'STANDARD', avatarInitials: 'TA', color: 'bg-patiyellow-400 text-black' },
  { id: 'u3', name: 'Equipe Prospecção', role: 'STANDARD', avatarInitials: 'EQ', color: 'bg-patiyellow-400 text-black' },
];

interface CRMContextType {
  leads: Lead[];
  standaloneContacts: StandaloneContact[];
  b2cSales: B2CSale[];
  currentUser: User | null;
  availableUsers: User[];
  isLoading: boolean;
  selectedLeadId: string | null;
  setSelectedLeadId: (id: string | null) => void;
  login: (userId: string) => void;
  logout: () => void;
  addLead: (lead: Lead) => void;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  addInteraction: (leadId: string, interaction: Interaction) => void;
  deleteInteraction: (leadId: string, interactionId: string) => void;
  addTask: (leadId: string, task: Task) => void;
  updateTask: (leadId: string, taskId: string, updates: Partial<Task>) => void;
  deleteTask: (leadId: string, taskId: string) => void;
  addAssociatedContact: (leadId: string, contact: AssociatedContact) => void;
  addStandaloneContact: (contact: StandaloneContact) => void;
  updateContact: (contactId: string, updates: Partial<StandaloneContact>) => void;
  deleteStandaloneContact: (id: string) => void;
  getAllContacts: () => StandaloneContact[];
  addB2CSale: (sale: B2CSale) => void;
  updateB2CSale: (id: string, updates: Partial<B2CSale>) => void;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export const CRMProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [standaloneContacts, setStandaloneContacts] = useState<StandaloneContact[]>([]);
  const [b2cSales, setB2cSales] = useState<B2CSale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [fetchedLeads, fetchedContacts, fetchedB2C] = await Promise.all([
          googleSheetsService.fetchData('getLeads'),
          googleSheetsService.fetchData('getContacts'),
          googleSheetsService.fetchData('getB2C')
        ]);

        const processedLeads = Array.isArray(fetchedLeads) ? fetchedLeads.map((l: any) => ({
          ...l,
          interactions: l.interactions || [],
          tasks: l.tasks || [],
          associatedContacts: l.associatedContacts || []
        })) : [];

        setLeads(processedLeads);
        setStandaloneContacts(Array.isArray(fetchedContacts) ? fetchedContacts : []);
        setB2cSales(Array.isArray(fetchedB2C) ? fetchedB2C : []);
      } catch (e) {
        console.error("Erro ao carregar dados iniciais", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const login = (userId: string) => {
    const user = AVAILABLE_USERS.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const logout = () => setCurrentUser(null);

  const addLead = (lead: Lead) => {
    setLeads(prev => [...prev, lead]);
    googleSheetsService.sendData('saveLead', lead);
  };

  const updateLead = (id: string, updates: Partial<Lead>) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
    googleSheetsService.sendData('updateRow', { sheetName: 'Leads', id, ...updates });
  };

  const deleteLead = (id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
    googleSheetsService.sendData('deleteRow', { sheetName: 'Leads', id });
  };

  const addInteraction = (leadId: string, interaction: Interaction) => {
    const enrichedInteraction = { ...interaction, createdBy: currentUser?.name || 'Sistema' };
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        const updated = {
          ...l,
          lastContactDate: interaction.date,
          interactions: [...(l.interactions || []), enrichedInteraction]
        };
        return updated;
      }
      return l;
    }));
    googleSheetsService.sendData('saveInteraction', { ...enrichedInteraction, leadId });
  };

  const deleteInteraction = (leadId: string, interactionId: string) => {
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        const updatedInteractions = (l.interactions || []).filter(i => i.id !== interactionId);
        googleSheetsService.sendData('updateRow', { sheetName: 'Leads', id: leadId, interactions: updatedInteractions });
        return { ...l, interactions: updatedInteractions };
      }
      return l;
    }));
  };

  const addTask = (leadId: string, task: Task) => {
    const enrichedTask = { 
        ...task, 
        createdBy: currentUser?.name || 'Sistema',
        assignedTo: task.assignedTo || currentUser?.id 
    };
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        return { ...l, tasks: [...(l.tasks || []), enrichedTask] };
      }
      return l;
    }));
    googleSheetsService.sendData('saveTask', { ...enrichedTask, leadId });
  };

  const updateTask = (leadId: string, taskId: string, updates: Partial<Task>) => {
    setLeads(prev => prev.map(l => {
        if (l.id === leadId) {
            const updatedTasks = (l.tasks || []).map(t => t.id === taskId ? { ...t, ...updates } : t);
            googleSheetsService.sendData('updateRow', { sheetName: 'Leads', id: leadId, tasks: updatedTasks });
            return { ...l, tasks: updatedTasks };
        }
        return l;
    }));
  };

  const deleteTask = (leadId: string, taskId: string) => {
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        const updatedTasks = (l.tasks || []).filter(t => t.id !== taskId);
        googleSheetsService.sendData('updateRow', { sheetName: 'Leads', id: leadId, tasks: updatedTasks });
        return { ...l, tasks: updatedTasks };
      }
      return l;
    }));
  };

  const addAssociatedContact = (leadId: string, contact: AssociatedContact) => {
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        const updatedContacts = [...(l.associatedContacts || []), contact];
        googleSheetsService.sendData('updateRow', { sheetName: 'Leads', id: leadId, associatedContacts: updatedContacts });
        return { ...l, associatedContacts: updatedContacts };
      }
      return l;
    }));
  };

  const addStandaloneContact = (contact: StandaloneContact) => {
      setStandaloneContacts(prev => [...prev, contact]);
      googleSheetsService.sendData('saveContact', contact);
  };

  const updateContact = (contactId: string, updates: Partial<StandaloneContact>) => {
      setStandaloneContacts(prev => prev.map(c => c.id === contactId ? { ...c, ...updates } : c));
      googleSheetsService.sendData('updateRow', { sheetName: 'Contatos', id: contactId, ...updates });
  };

  const deleteStandaloneContact = (id: string) => {
      setStandaloneContacts(prev => prev.filter(c => c.id !== id));
      googleSheetsService.sendData('deleteRow', { sheetName: 'Contatos', id });
  };

  const getAllContacts = (): StandaloneContact[] => {
      const contactsFromLeads: StandaloneContact[] = leads.flatMap(lead => 
          (lead.associatedContacts || []).map(contact => ({
              ...contact,
              notes: '',
              schools: [{ schoolName: lead.name, leadId: lead.id }]
          } as StandaloneContact))
      );
      return [...contactsFromLeads, ...standaloneContacts];
  };

  const addB2CSale = (sale: B2CSale) => {
    setB2cSales(prev => [...prev, sale]);
    googleSheetsService.sendData('saveB2C', sale);
  };

  const updateB2CSale = (id: string, updates: Partial<B2CSale>) => {
    setB2cSales(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    googleSheetsService.sendData('updateRow', { sheetName: 'VendasB2C', id, ...updates });
  };

  return (
    <CRMContext.Provider value={{ 
        leads, standaloneContacts, b2cSales, currentUser, availableUsers: AVAILABLE_USERS,
        isLoading, selectedLeadId, setSelectedLeadId, login, logout, addLead, updateLead, deleteLead, addInteraction, deleteInteraction, addTask, updateTask, deleteTask,
        addAssociatedContact, addStandaloneContact, updateContact, deleteStandaloneContact, getAllContacts, 
        addB2CSale, updateB2CSale
    }}>
      {children}
    </CRMContext.Provider>
  );
};

export const useCRM = () => {
  const context = useContext(CRMContext);
  if (!context) throw new Error("useCRM must be used within a CRMProvider");
  return context;
};
