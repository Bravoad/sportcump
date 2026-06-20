export type LeadStatus = 'new' | 'contacted' | 'paid' | 'closed';

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  campId: string;
  comment?: string | null;
  status: LeadStatus;
  createdAt: string;
};

export type LeadCreateInput = Pick<Lead, 'name' | 'phone' | 'email' | 'campId' | 'comment'>;
