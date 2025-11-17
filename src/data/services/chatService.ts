import { RealtimeChannel } from '@supabase/supabase-js';
import { Conversacion, ConversacionConUltimoMensaje, Mensaje } from '../../domain/entities/Chat';
import { supabase } from './supabaseClient';

export const chatService = {
  // ============================================
  // CONVERSACIONES
  // ============================================
  
  async getOrCreateConversacion(
    entrenadorId: string,
    usuarioId: string
  ): Promise<string> {
    const { data, error } = await supabase.rpc('get_or_create_conversacion', {
      p_entrenador_id: entrenadorId,
      p_usuario_id: usuarioId,
    });

    if (error) throw error;
    return data as string;
  },

  async getConversaciones(): Promise<ConversacionConUltimoMensaje[]> {
    const { data, error } = await supabase
      .from('conversaciones_con_ultimo_mensaje')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getConversacionById(id: string): Promise<Conversacion | null> {
    const { data, error } = await supabase
      .from('conversaciones')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  // ============================================
  // MENSAJES
  // ============================================
  
  async getMensajes(conversacionId: string): Promise<Mensaje[]> {
    const { data, error } = await supabase
      .from('mensajes')
      .select('*')
      .eq('conversacion_id', conversacionId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async enviarMensaje(
    conversacionId: string,
    remitenteId: string,
    contenido: string
  ): Promise<Mensaje> {
    const { data, error } = await supabase
      .from('mensajes')
      .insert({
        conversacion_id: conversacionId,
        remitente_id: remitenteId,
        contenido,
        leido: false,
      })
      .select()
      .single();

    if (error) {
      console.error('Error enviando mensaje:', error);
      throw error;
    }
    return data;
  },

  async marcarComoLeido(mensajeIds: string[]): Promise<void> {
    const { error } = await supabase
      .from('mensajes')
      .update({ leido: true })
      .in('id', mensajeIds);

    if (error) throw error;
  },

  async marcarTodosMensajesLeidos(conversacionId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('mensajes')
      .update({ leido: true })
      .eq('conversacion_id', conversacionId)
      .neq('remitente_id', userId)
      .eq('leido', false);

    if (error) throw error;
  },

  // ============================================
  // REALTIME SUBSCRIPTIONS
  // ============================================
  
  subscribeToMensajes(
    conversacionId: string,
    onNewMensaje: (mensaje: Mensaje) => void
  ): RealtimeChannel {
    const channel = supabase
      .channel(`mensajes:${conversacionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'mensajes',
          filter: `conversacion_id=eq.${conversacionId}`,
        },
        (payload) => {
          onNewMensaje(payload.new as Mensaje);
        }
      )
      .subscribe();

    return channel;
  },

  subscribeToConversaciones(
    userId: string,
    onConversacionUpdated: (conversacion: Conversacion) => void
  ): RealtimeChannel {
    const channel = supabase
      .channel(`conversaciones:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversaciones',
        },
        (payload) => {
          const conversacion = payload.new as Conversacion;
          if (
            conversacion.entrenador_id === userId ||
            conversacion.usuario_id === userId
          ) {
            onConversacionUpdated(conversacion);
          }
        }
      )
      .subscribe();

    return channel;
  },

  unsubscribe(channel: RealtimeChannel): void {
    supabase.removeChannel(channel);
  },
};
