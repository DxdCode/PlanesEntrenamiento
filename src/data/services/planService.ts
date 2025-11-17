import { PlanEntrenamiento } from '../../domain/entities/PlanEntrenamiento';
import { supabase } from './supabaseClient';

export const planService = {
  async getPlanes(): Promise<PlanEntrenamiento[]> {
    const { data, error } = await supabase
      .from('planes_entrenamiento')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getPlanById(id: number): Promise<PlanEntrenamiento | null> {
    const { data, error } = await supabase
      .from('planes_entrenamiento')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getPlanesByEntrenador(entrenadorId: string): Promise<PlanEntrenamiento[]> {
    const { data, error } = await supabase
      .from('planes_entrenamiento')
      .select('*')
      .eq('entrenador_id', entrenadorId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createPlan(
    entrenadorId: string,
    nombre: string,
    descripcion: string | null,
    rutinasIds: number[] = []
  ): Promise<PlanEntrenamiento> {
    console.log('createPlan called with entrenadorId:', entrenadorId);
    
    const { data, error } = await supabase
      .from('planes_entrenamiento')
      .insert({
        entrenador_id: entrenadorId,
        nombre,
        descripcion,
        rutinas_ids: rutinasIds,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating plan:', error);
      throw error;
    }
    return data;
  },

  async updatePlan(id: number, updates: Partial<PlanEntrenamiento>): Promise<PlanEntrenamiento> {
    const { data, error } = await supabase
      .from('planes_entrenamiento')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deletePlan(id: number): Promise<void> {
    const { error } = await supabase
      .from('planes_entrenamiento')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};
