import { Progreso } from '../../domain/entities/Progreso';
import { supabase } from './supabaseClient';

export const progresoService = {
  async getProgresos(usuarioId: string): Promise<Progreso[]> {
    const { data, error } = await supabase
      .from('progreso')
      .select('*')
      .eq('usuario_id', usuarioId)
      .order('fecha', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getProgresoById(id: number): Promise<Progreso | null> {
    const { data, error } = await supabase
      .from('progreso')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async createProgreso(
    usuarioId: string,
    rutinaId: number | null,
    fecha: string,
    pesoCorporal: number | null,
    fotoUrl: string | null,
    notas: string | null
  ): Promise<Progreso> {
    const { data, error } = await supabase
      .from('progreso')
      .insert({
        usuario_id: usuarioId,
        rutina_id: rutinaId,
        fecha,
        peso_corporal: pesoCorporal,
        foto_url: fotoUrl,
        notas,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateProgreso(id: number, updates: Partial<Progreso>): Promise<Progreso> {
    const { data, error } = await supabase
      .from('progreso')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteProgreso(id: number): Promise<void> {
    const { error } = await supabase
      .from('progreso')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};
