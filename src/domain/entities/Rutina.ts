export interface Rutina {
  id: number;
  entrenador_id: string | null;
  nombre: string;
  descripcion: string | null;
  videos_urls: string[] | null;
  created_at: string;
}
