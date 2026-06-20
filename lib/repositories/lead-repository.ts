import { getLocalLeads, setLocalLeads } from '@/lib/local-store';
import { getSupabaseAdminClient } from '@/lib/supabase/server';
import type { Lead, LeadCreateInput, LeadStatus } from '@/types/lead';

type LeadRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  camp_id: string;
  comment: string | null;
  status: Lead['status'];
  created_at: string;
};

function mapLeadRow(row: LeadRow): Lead {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    campId: row.camp_id,
    comment: row.comment,
    status: row.status,
    createdAt: row.created_at
  };
}

export async function createLead(input: LeadCreateInput): Promise<Lead> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    const lead: Lead = {
      id: crypto.randomUUID(),
      name: input.name,
      phone: input.phone,
      email: input.email ?? null,
      campId: input.campId,
      comment: input.comment ?? null,
      status: 'new',
      createdAt: new Date().toISOString()
    };
    setLocalLeads([lead, ...getLocalLeads()]);
    return lead;
  }

  const { data, error } = await supabase
    .from('leads')
    .insert({
      name: input.name,
      phone: input.phone,
      email: input.email ?? null,
      camp_id: input.campId,
      comment: input.comment ?? null,
      status: 'new'
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapLeadRow(data as LeadRow);
}

export async function listLeads(): Promise<Lead[]> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    return getLocalLeads().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as LeadRow[]).map(mapLeadRow);
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<Lead> {
  const supabase = getSupabaseAdminClient();

  if (!supabase) {
    const leads = getLocalLeads();
    const target = leads.find((lead) => lead.id === id);

    if (!target) {
      throw new Error('Заявка не найдена');
    }

    const updated: Lead = { ...target, status };
    setLocalLeads(leads.map((lead) => (lead.id === id ? updated : lead)));
    return updated;
  }

  const { data, error } = await supabase
    .from('leads')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapLeadRow(data as LeadRow);
}
