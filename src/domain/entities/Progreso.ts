export interface Progreso {
  id: number;
  usuario_id: string;
  rutina_id: number | null;
  fecha: string;
  peso_corporal: number | null;
  foto_url: string | null;
  notas: string | null;
  created_at: string;
}
