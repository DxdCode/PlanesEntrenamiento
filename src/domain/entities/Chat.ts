export interface Conversacion {
  id: string;
  entrenador_id: string;
  usuario_id: string;
  created_at: string;
  updated_at: string;
}

export interface ConversacionConUltimoMensaje extends Conversacion {
  ultimo_mensaje: string | null;
  ultimo_mensaje_fecha: string | null;
  ultimo_remitente_id: string | null;
  mensajes_no_leidos: number;
}

export interface Mensaje {
  id: string;
  conversacion_id: string;
  remitente_id: string;
  contenido: string;
  leido: boolean;
  created_at: string;
}
