import { Rutina } from '../../domain/entities/Rutina';
import { supabase } from './supabaseClient';

export const rutinaService = {
  async getRutinas(): Promise<Rutina[]> {
    const { data, error } = await supabase
      .from('rutinas')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getRutinasForUsuario(usuarioId: string): Promise<Rutina[]> {
    // Primero obtener los ids de rutinas asignadas al usuario
    const { data: asignaciones, error: errAsig } = await supabase
      .from('asignaciones')
      .select('rutina_id')
      .eq('usuario_id', usuarioId);

    if (errAsig) throw errAsig;

    const rutinaIds = (asignaciones || []).map((a: any) => a.rutina_id).filter(Boolean);

    if (rutinaIds.length === 0) return [];

    const { data, error } = await supabase
      .from('rutinas')
      .select('*')
      .in('id', rutinaIds)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getRutinaById(id: number): Promise<Rutina | null> {
    const { data, error } = await supabase
      .from('rutinas')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getRutinasByEntrenador(entrenadorId: string): Promise<Rutina[]> {
    const { data, error } = await supabase
      .from('rutinas')
      .select('*')
      .eq('entrenador_id', entrenadorId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createRutina(
    entrenadorId: string,
    nombre: string,
    descripcion: string | null
  ): Promise<Rutina> {
    console.log('createRutina called with entrenadorId:', entrenadorId);
    
    const { data, error } = await supabase
      .from('rutinas')
      .insert({
        entrenador_id: entrenadorId,
        nombre,
        descripcion,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating rutina:', error);
      throw error;
    }
    return data;
  },

  async updateRutina(id: number, updates: Partial<Rutina>): Promise<Rutina> {
    const { data, error } = await supabase
      .from('rutinas')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteRutina(id: number): Promise<void> {
    const { error } = await supabase
      .from('rutinas')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async addVideoToRutina(id: number, videoUrl: string): Promise<Rutina> {
    // Obtener rutina actual
    const rutina = await this.getRutinaById(id);
    if (!rutina) throw new Error('Rutina no encontrada');

    // Agregar video al array
    const videos = rutina.videos_urls || [];
    videos.push(videoUrl);

    // Actualizar rutina
    return this.updateRutina(id, { videos_urls: videos });
  },

  async removeVideoFromRutina(id: number, videoUrl: string): Promise<Rutina> {
    // Obtener rutina actual
    const rutina = await this.getRutinaById(id);
    if (!rutina) throw new Error('Rutina no encontrada');

    // Remover video del array
    const videos = (rutina.videos_urls || []).filter((url) => url !== videoUrl);

    // Actualizar rutina
    return this.updateRutina(id, { videos_urls: videos });
  },
};
