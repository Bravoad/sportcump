import { seedCamps } from '@/data/seed-camps';
import type { Camp } from '@/types/camp';
import type { Lead } from '@/types/lead';

const globalStore = globalThis as typeof globalThis & {
  __sportCamps?: Camp[];
  __sportLeads?: Lead[];
};

export function getLocalCamps(): Camp[] {
  if (!globalStore.__sportCamps) {
    globalStore.__sportCamps = structuredClone(seedCamps);
  }

  return globalStore.__sportCamps;
}

export function setLocalCamps(camps: Camp[]): void {
  globalStore.__sportCamps = camps;
}

export function getLocalLeads(): Lead[] {
  if (!globalStore.__sportLeads) {
    globalStore.__sportLeads = [];
  }

  return globalStore.__sportLeads;
}

export function setLocalLeads(leads: Lead[]): void {
  globalStore.__sportLeads = leads;
}
