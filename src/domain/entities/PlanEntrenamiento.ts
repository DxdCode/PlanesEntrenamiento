export interface PlanEntrenamiento {
  id: number;
  entrenador_id: string | null;
  nombre: string;
  descripcion: string | null;
  rutinas_ids: number[];
  created_at: string;
}
