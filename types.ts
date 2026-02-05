
export enum PipelineStage {
  NEW_LEAD = 'Novo Lead',
  QUALIFICATION = 'Qualificação',
  PROPOSAL = 'Proposta',
  NEGOTIATION = 'Negociação',
  CLOSED_WON = 'Fechado Ganho',
  CLOSED_LOST = 'Perdido',
}

export type LeadTemperature = 
  | 'FOGOOOOOO' 
  | 'QUENTE' 
  | 'MORNO' 
  | 'FRIO' 
  | 'FROZEN' 
  | 'CAI FORA, NÃO LIGAR MAIS';

export type ContactRoleType = 'DECISOR' | 'CANAL / INFLUENCIADOR';

export type LeadType = 'SCHOOL' | 'COMPANY';

export type UserRole = 'ADMIN' | 'STANDARD';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatarInitials: string;
  color: string;
  pin?: string;
}

export interface Interaction {
  id: string;
  date: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  content: string;
  sentiment?: 'Positive' | 'Neutral' | 'Negative';
  createdBy?: string;
}

export interface Task {
  id: string;
  description: string;
  dueDate: string;
  completed: boolean;
  assignedTo?: string;
  createdBy?: string;
}

export interface AssociatedContact {
  id: string;
  name: string;
  role: string; 
  email: string;
  phone?: string;
  birthday?: string;
  type?: ContactRoleType;
  schoolName?: string; 
}

export interface ContactSchoolLink {
    schoolName: string;
    leadId?: string;
}

export interface StandaloneContact extends AssociatedContact {
  notes?: string;
  schools: ContactSchoolLink[];
}

export interface Lead {
  id: string;
  type: LeadType;
  name: string;
  company: string;
  website?: string;
  instagram?: string;
  address?: string;
  city?: string;
  coordinatorName?: string;
  coordinatorEmail?: string;
  coordinatorBirthday?: string;
  coordinatorPhone?: string;
  whatsapp?: string;
  prefersWhatsapp?: boolean;
  firstContactName?: string;
  firstContactObservation?: string;
  registrationDate: string;
  salesRepresentative?: string;
  temperature?: LeadTemperature;
  email: string; 
  phone: string;
  source: string;
  stage: PipelineStage;
  numberOfStudents?: number;
  value: number;
  closedProjects?: string;
  lastContactDate: string;
  interactions: Interaction[];
  tasks: Task[];
  associatedContacts: AssociatedContact[];
  aiSummary?: string;
  nextSuggestedAction?: string;
}

export enum B2CStatus {
  INTERESTED = 'Interessado',
  QUOTE_SENT = 'Cotação Enviada',
  WAITING_PAYMENT = 'Aguardando Pagamento',
  SOLD = 'Vendido / Confirmado',
  LOST = 'Perdido'
}

export type B2CCategory = 
  | 'Viagem com crianças'
  | 'Cruzeiros'
  | 'Família'
  | 'Grupos'
  | 'Internacional';

export interface B2CSale {
  id: string;
  clientName: string;
  cpf?: string;
  rg?: string;
  birthDate?: string;
  email: string;
  phone: string;
  instagram?: string;
  address?: string;
  city?: string;
  firstContactDate?: string;
  productOfInterest: string;
  categories?: B2CCategory[];
  value: number;
  status: B2CStatus;
  notes?: string;
  registrationDate: string;
  salesRepresentative: string;
}

export interface AIAnalysisResult {
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  keyObjections: string[];
}
