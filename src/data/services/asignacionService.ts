import { Asignacion } from '../../domain/entities/Asignacion';
import { supabase } from './supabaseClient';

export const asignacionService = {
  async getAsignacionesByUsuario(usuarioId: string): Promise<Asignacion[]> {
    const { data, error } = await supabase
      .from('asignaciones')
      .select('*')
      .eq('usuario_id', usuarioId)
      .order('fecha_asignacion', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getAsignacionesByEntrenador(entrenadorId: string): Promise<Asignacion[]> {
    const { data, error } = await supabase
      .from('asignaciones')
      .select('*')
      .eq('entrenador_id', entrenadorId)
      .order('fecha_asignacion', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createAsignacion(
    usuarioId: string,
    entrenadorId: string | null,
    rutinaId: number | null,
    planId: number | null
  ): Promise<Asignacion> {
    // Prevent duplicate assignments: check by usuario + plan OR usuario + rutina
    const filter: any = { usuario_id: usuarioId };
    if (planId != null) filter.plan_id = planId;
    else if (rutinaId != null) filter.rutina_id = rutinaId;

    const { data: existing, error: errExisting } = await supabase
      .from('asignaciones')
      .select('id')
      .match(filter);

    if (errExisting) throw errExisting;
    if (existing && (existing as any[]).length > 0) {
      throw new Error('La asignación ya existe');
    }

    const { data, error } = await supabase
      .from('asignaciones')
      .insert({
        usuario_id: usuarioId,
        entrenador_id: entrenadorId,
        rutina_id: rutinaId,
        plan_id: planId,
        fecha_asignacion: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getAsignacionesByPlan(planId: number): Promise<Asignacion[]> {
    // Include perfil info for the usuario when possible
    const { data, error } = await supabase
      .from('asignaciones')
      .select('id, usuario_id, entrenador_id, rutina_id, plan_id, fecha_asignacion, usuario:perfiles(id, nombre)')
      .eq('plan_id', planId)
      .order('fecha_asignacion', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async deleteAsignacion(id: number): Promise<void> {
    const { error } = await supabase
      .from('asignaciones')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};
