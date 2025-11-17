-- ============================================
-- SCHEMA DE CHAT 1-A-1 EN TIEMPO REAL
-- Sistema de mensajería entre entrenador y usuario
-- ============================================

-- 1. TABLA: conversaciones
-- Almacena las conversaciones 1-a-1 entre entrenador y usuario
-- ============================================
CREATE TABLE IF NOT EXISTS public.conversaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entrenador_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    -- Asegurar que solo existe una conversación por par entrenador-usuario
    UNIQUE(entrenador_id, usuario_id)
);

-- Habilitar RLS
ALTER TABLE public.conversaciones ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso
CREATE POLICY "Los usuarios pueden ver sus conversaciones"
    ON public.conversaciones FOR SELECT
    USING (auth.uid() = entrenador_id OR auth.uid() = usuario_id);

CREATE POLICY "Los entrenadores pueden crear conversaciones"
    ON public.conversaciones FOR INSERT
    WITH CHECK (
        auth.uid() = entrenador_id AND
        EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'entrenador'
        )
    );

CREATE POLICY "Los usuarios pueden crear conversaciones"
    ON public.conversaciones FOR INSERT
    WITH CHECK (
        auth.uid() = usuario_id AND
        EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'usuario'
        )
    );

-- 2. TABLA: mensajes
-- Almacena los mensajes de cada conversación
-- ============================================
CREATE TABLE IF NOT EXISTS public.mensajes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversacion_id UUID NOT NULL REFERENCES public.conversaciones(id) ON DELETE CASCADE,
    remitente_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    contenido TEXT NOT NULL,
    leido BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.mensajes ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso
CREATE POLICY "Los usuarios pueden ver mensajes de sus conversaciones"
    ON public.mensajes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.conversaciones
            WHERE id = conversacion_id
            AND (entrenador_id = auth.uid() OR usuario_id = auth.uid())
        )
    );

CREATE POLICY "Los usuarios pueden enviar mensajes en sus conversaciones"
    ON public.mensajes FOR INSERT
    WITH CHECK (
        remitente_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.conversaciones
            WHERE id = conversacion_id
            AND (entrenador_id = auth.uid() OR usuario_id = auth.uid())
        )
    );

CREATE POLICY "Los usuarios pueden marcar mensajes como leídos"
    ON public.mensajes FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.conversaciones
            WHERE id = conversacion_id
            AND (entrenador_id = auth.uid() OR usuario_id = auth.uid())
        )
    );

-- 3. ÍNDICES PARA PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_conversaciones_entrenador ON public.conversaciones(entrenador_id);
CREATE INDEX IF NOT EXISTS idx_conversaciones_usuario ON public.conversaciones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_mensajes_conversacion ON public.mensajes(conversacion_id);
CREATE INDEX IF NOT EXISTS idx_mensajes_remitente ON public.mensajes(remitente_id);
CREATE INDEX IF NOT EXISTS idx_mensajes_created_at ON public.mensajes(created_at DESC);

-- 4. FUNCIÓN PARA ACTUALIZAR updated_at EN CONVERSACIONES
-- ============================================
CREATE OR REPLACE FUNCTION public.update_conversacion_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.conversaciones
    SET updated_at = NOW()
    WHERE id = NEW.conversacion_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para actualizar timestamp cuando se envía un mensaje
DROP TRIGGER IF EXISTS update_conversacion_on_new_message ON public.mensajes;
CREATE TRIGGER update_conversacion_on_new_message
AFTER INSERT ON public.mensajes
FOR EACH ROW
EXECUTE FUNCTION public.update_conversacion_timestamp();

-- 5. HABILITAR REALTIME
-- ============================================
-- Habilitar publicación de cambios para Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.mensajes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversaciones;

-- 6. FUNCIÓN HELPER PARA OBTENER O CREAR CONVERSACIÓN
-- ============================================
CREATE OR REPLACE FUNCTION public.get_or_create_conversacion(
    p_entrenador_id UUID,
    p_usuario_id UUID
)
RETURNS UUID AS $$
DECLARE
    v_conversacion_id UUID;
BEGIN
    -- Intentar obtener conversación existente
    SELECT id INTO v_conversacion_id
    FROM public.conversaciones
    WHERE entrenador_id = p_entrenador_id
    AND usuario_id = p_usuario_id;
    
    -- Si no existe, crear nueva
    IF v_conversacion_id IS NULL THEN
        INSERT INTO public.conversaciones (entrenador_id, usuario_id)
        VALUES (p_entrenador_id, p_usuario_id)
        RETURNING id INTO v_conversacion_id;
    END IF;
    
    RETURN v_conversacion_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Otorgar permisos
GRANT EXECUTE ON FUNCTION public.get_or_create_conversacion(UUID, UUID) TO authenticated;

-- 7. VISTA PARA OBTENER ÚLTIMO MENSAJE DE CADA CONVERSACIÓN
-- ============================================
CREATE OR REPLACE VIEW public.conversaciones_con_ultimo_mensaje AS
SELECT 
    c.id,
    c.entrenador_id,
    c.usuario_id,
    c.created_at,
    c.updated_at,
    m.contenido as ultimo_mensaje,
    m.created_at as ultimo_mensaje_fecha,
    m.remitente_id as ultimo_remitente_id,
    (
        SELECT COUNT(*)
        FROM public.mensajes
        WHERE conversacion_id = c.id
        AND remitente_id != auth.uid()
        AND leido = FALSE
    ) as mensajes_no_leidos
FROM public.conversaciones c
LEFT JOIN LATERAL (
    SELECT contenido, created_at, remitente_id
    FROM public.mensajes
    WHERE conversacion_id = c.id
    ORDER BY created_at DESC
    LIMIT 1
) m ON true
WHERE c.entrenador_id = auth.uid() OR c.usuario_id = auth.uid()
ORDER BY c.updated_at DESC;
