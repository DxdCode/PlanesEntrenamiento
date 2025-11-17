export interface Asignacion {
  id: number;
  usuario_id: string;
  entrenador_id: string | null;
  rutina_id: number | null;
  plan_id: number | null;
  fecha_asignacion: string;
}
