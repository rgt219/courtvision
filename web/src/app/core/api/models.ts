export interface Team {
  id: number;
  abbreviation: string;
  city: string;
  name: string;
  fullName: string;
  conference: Conference | null;
  division: string | null;
}

export type Conference = 'East' | 'West';
