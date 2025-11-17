import { RealtimeChannel } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { chatService } from '../../data/services/chatService';
import { ConversacionConUltimoMensaje, Mensaje } from '../../domain/entities/Chat';

export const useChat = (conversacionId?: string, userId?: string) => {
  const [conversaciones, setConversaciones] = useState<ConversacionConUltimoMensaje[]>([]);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar lista de conversaciones
  const loadConversaciones = async () => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await chatService.getConversaciones();
      setConversaciones(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cargar mensajes de una conversación
  const loadMensajes = async () => {
    if (!conversacionId) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await chatService.getMensajes(conversacionId);
      setMensajes(data);
      
      // Marcar mensajes como leídos
      if (userId) {
        await chatService.marcarTodosMensajesLeidos(conversacionId, userId);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Enviar mensaje
  const enviarMensaje = async (contenido: string) => {
    if (!conversacionId || !userId || !contenido.trim()) {
      return { success: false, error: 'Datos incompletos' };
    }

    setSending(true);
    try {
      const mensaje = await chatService.enviarMensaje(
        conversacionId,
        userId,
        contenido.trim()
      );
      
      // Agregar mensaje optimísticamente (será reemplazado por Realtime)
      setMensajes((prev) => [...prev, mensaje]);
      
      return { success: true, data: mensaje };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      setSending(false);
    }
  };

  // Obtener o crear conversación con un entrenador/usuario
  const getOrCreateConversacion = async (
    entrenadorId: string,
    usuarioId: string
  ) => {
    try {
      const conversacionId = await chatService.getOrCreateConversacion(
        entrenadorId,
        usuarioId
      );
      return { success: true, conversacionId };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Suscribirse a nuevos mensajes en tiempo real
  useEffect(() => {
    if (!conversacionId) return;

    let channel: RealtimeChannel;

    const subscribe = async () => {
      channel = chatService.subscribeToMensajes(conversacionId, (nuevoMensaje) => {
        setMensajes((prev) => {
          // Evitar duplicados
          if (prev.some((m) => m.id === nuevoMensaje.id)) {
            return prev;
          }
          return [...prev, nuevoMensaje];
        });

        // Marcar como leído si no es del usuario actual
        if (userId && nuevoMensaje.remitente_id !== userId) {
          chatService.marcarComoLeido([nuevoMensaje.id]);
        }
      });
    };

    subscribe();

    return () => {
      if (channel) {
        chatService.unsubscribe(channel);
      }
    };
  }, [conversacionId, userId]);

  // Suscribirse a actualizaciones de conversaciones
  useEffect(() => {
    if (!userId) return;

    let channel: RealtimeChannel;

    const subscribe = async () => {
      channel = chatService.subscribeToConversaciones(userId, () => {
        // Recargar lista de conversaciones cuando hay cambios
        loadConversaciones();
      });
    };

    subscribe();

    return () => {
      if (channel) {
        chatService.unsubscribe(channel);
      }
    };
  }, [userId]);

  // Cargar datos iniciales
  useEffect(() => {
    if (conversacionId) {
      loadMensajes();
    } else if (userId) {
      loadConversaciones();
    }
  }, [conversacionId, userId]);

  return {
    conversaciones,
    mensajes,
    loading,
    sending,
    error,
    enviarMensaje,
    getOrCreateConversacion,
    refetchConversaciones: loadConversaciones,
    refetchMensajes: loadMensajes,
  };
};
