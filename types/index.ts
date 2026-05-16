export type Client = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
  createdAt: string;
};

export type QuoteLine = {
  id: string;
  label: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  vatRate: number;
};

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'refused' | 'paid';

export type Quote = {
  id: string;
  number: string;
  clientId?: string;
  clientName: string;
  lines: QuoteLine[];
  notes?: string;
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
  totalHT: number;
  totalTTC: number;
  totalVAT: number;
};

export type UserProfile = {
  id: string;
  email: string;
  companyName: string;
  trade?: string;
  siret?: string;
  address?: string;
  phone?: string;
  logoUrl?: string;
  vatNumber?: string;
};
