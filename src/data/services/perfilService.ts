import { Perfil } from '../../domain/entities/Perfil';
import { supabase } from './supabaseClient';

export const perfilService = {
  async createPerfil(userId: string, nombre: string, rol: 'entrenador' | 'usuario'): Promise<Perfil> {
    const { data, error } = await supabase
      .from('perfiles')
      .insert({
        id: userId,
        nombre,
        rol,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getPerfil(userId: string): Promise<Perfil | null> {
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async updatePerfil(userId: string, updates: Partial<Perfil>): Promise<Perfil> {
    const { data, error } = await supabase
      .from('perfiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getAllUsuarios(): Promise<Perfil[]> {
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .eq('rol', 'usuario')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },
};
