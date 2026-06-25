export interface DashboardStats { conformes:number; attention:number; nonConformes:number; total:number; }
export interface StatusDistribution { SC:number; NS:number; N2:number; }
export interface EvolutionPoint { annee:number; semaine:number; ufc?:number; sc?:number; ns?:number; n2?:number; total?:number; }
export interface DashboardResponse {
  site:string;
  sanitaryIndex:number;
  stats:DashboardStats;
  statusDistribution:StatusDistribution;
  evolution:EvolutionPoint[];
  topNonConformes:any[];
}
// lib/types.ts
export interface EvolutionPoint {
  semaine: number;
  sc?: number;
  ns?: number;
  n2?: number;
  np?: number;
}

export interface StatusDistribution {
  SC: number;
  NS: number;
  N2: number;
}
