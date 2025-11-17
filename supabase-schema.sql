-- ============================================
-- ESQUEMA COMPLETO DE BASE DE DATOS - SUPABASE
-- Aplicación de Entrenamiento
-- ============================================

-- 1. HABILITAR RLS EN TODAS LAS TABLAS
-- ============================================

-- 2. TABLA: perfiles
-- Almacena información adicional de los usuarios
-- ============================================
CREATE TABLE IF NOT EXISTS public.perfiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nombre TEXT,
    rol TEXT NOT NULL CHECK (rol IN ('entrenador', 'usuario')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;

-- Create a SECURITY DEFINER helper to check if a given user is a trainer.
CREATE OR REPLACE FUNCTION public.is_entrenador(target_uid UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_rol TEXT;
BEGIN
    SELECT rol INTO v_rol FROM public.perfiles WHERE id = target_uid;
    RETURN v_rol = 'entrenador';
EXCEPTION WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Políticas de acceso
CREATE POLICY "Los usuarios pueden insertar su propio perfil"
    ON public.perfiles FOR INSERT
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Los usuarios pueden ver perfiles"
    ON public.perfiles FOR SELECT
    USING (auth.uid() = id OR public.is_entrenador(auth.uid()));

CREATE POLICY "Los usuarios pueden actualizar su propio perfil"
    ON public.perfiles FOR UPDATE
    USING (auth.uid() = id);

-- 3. TABLA: rutinas
-- ============================================
CREATE TABLE IF NOT EXISTS public.rutinas (
    id SERIAL PRIMARY KEY,
    entrenador_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    videos_urls TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.rutinas ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso
CREATE POLICY "Ver rutinas: entrenadores o usuarios asignados"
    ON public.rutinas FOR SELECT
    USING (
        -- Entrenadores pueden ver rutinas (para gestionar las suyas)
        EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'entrenador'
        )
        -- Usuarios pueden ver solo las rutinas que les hayan sido asignadas
        OR EXISTS (
            SELECT 1 FROM public.asignaciones
            WHERE usuario_id = auth.uid() AND rutina_id = public.rutinas.id
        )
    );

CREATE POLICY "Los entrenadores pueden crear rutinas"
    ON public.rutinas FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'entrenador'
        )
    );

CREATE POLICY "Los entrenadores pueden actualizar sus rutinas"
    ON public.rutinas FOR UPDATE
    USING (entrenador_id = auth.uid());

CREATE POLICY "Los entrenadores pueden eliminar sus rutinas"
    ON public.rutinas FOR DELETE
    USING (entrenador_id = auth.uid());

-- 4. TABLA: planes_entrenamiento
-- ============================================
CREATE TABLE IF NOT EXISTS public.planes_entrenamiento (
    id SERIAL PRIMARY KEY,
    entrenador_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    rutinas_ids INTEGER[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.planes_entrenamiento ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Todos pueden ver planes"
    ON public.planes_entrenamiento FOR SELECT
    USING (true);

CREATE POLICY "Los entrenadores pueden crear planes"
    ON public.planes_entrenamiento FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'entrenador'
        )
    );

CREATE POLICY "Los entrenadores pueden actualizar sus planes"
    ON public.planes_entrenamiento FOR UPDATE
    USING (entrenador_id = auth.uid());

CREATE POLICY "Los entrenadores pueden eliminar sus planes"
    ON public.planes_entrenamiento FOR DELETE
    USING (entrenador_id = auth.uid());

-- 5. TABLA: progreso
-- ============================================
CREATE TABLE IF NOT EXISTS public.progreso (
    id SERIAL PRIMARY KEY,
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    rutina_id INTEGER REFERENCES public.rutinas(id) ON DELETE SET NULL,
    fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    peso_corporal DECIMAL(5,2),
    foto_url TEXT,
    notas TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.progreso ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Los usuarios pueden ver su propio progreso"
    ON public.progreso FOR SELECT
    USING (usuario_id = auth.uid());

CREATE POLICY "Los usuarios pueden crear su propio progreso"
    ON public.progreso FOR INSERT
    WITH CHECK (
        usuario_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'usuario'
        )
    );

CREATE POLICY "Solo usuarios pueden actualizar su propio progreso"
    ON public.progreso FOR UPDATE
    USING (
        usuario_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'usuario'
        )
    );

CREATE POLICY "Solo usuarios pueden eliminar su propio progreso"
    ON public.progreso FOR DELETE
    USING (
        usuario_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'usuario'
        )
    );

-- 6. TABLA: asignaciones
-- ============================================
CREATE TABLE IF NOT EXISTS public.asignaciones (
    id SERIAL PRIMARY KEY,
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    entrenador_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    rutina_id INTEGER REFERENCES public.rutinas(id) ON DELETE CASCADE,
    plan_id INTEGER REFERENCES public.planes_entrenamiento(id) ON DELETE CASCADE,
    fecha_asignacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CHECK (
        (rutina_id IS NOT NULL AND plan_id IS NULL) OR
        (rutina_id IS NULL AND plan_id IS NOT NULL)
    )
);

ALTER TABLE public.asignaciones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Los usuarios pueden ver sus asignaciones"
    ON public.asignaciones FOR SELECT
    USING (usuario_id = auth.uid() OR entrenador_id = auth.uid());

CREATE POLICY "Los entrenadores pueden crear asignaciones"
    ON public.asignaciones FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.perfiles
            WHERE id = auth.uid() AND rol = 'entrenador'
        )
    );

CREATE POLICY "Los entrenadores pueden eliminar sus asignaciones"
    ON public.asignaciones FOR DELETE
    USING (entrenador_id = auth.uid());

-- ============================================
-- ÍNDICES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_rutinas_entrenador ON public.rutinas(entrenador_id);
CREATE INDEX IF NOT EXISTS idx_planes_entrenador ON public.planes_entrenamiento(entrenador_id);
CREATE INDEX IF NOT EXISTS idx_progreso_usuario ON public.progreso(usuario_id);
CREATE INDEX IF NOT EXISTS idx_progreso_fecha ON public.progreso(fecha DESC);
CREATE INDEX IF NOT EXISTS idx_asignaciones_usuario ON public.asignaciones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_asignaciones_entrenador ON public.asignaciones(entrenador_id);

-- ============================================
-- FUNCIÓN PARA CREAR PERFIL AUTOMÁTICAMENTE
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    BEGIN
        INSERT INTO public.perfiles (id, nombre, rol, created_at)
        VALUES (
            NEW.id,
            COALESCE(
                (CASE WHEN NEW.raw_user_meta_data IS NOT NULL THEN NEW.raw_user_meta_data ->> 'nombre' END),
                NULL
            ),
            CASE
                WHEN (
                    NEW.raw_user_meta_data IS NOT NULL
                    AND LOWER(NEW.raw_user_meta_data ->> 'rol') = 'entrenador'
                ) THEN 'entrenador'
                ELSE 'usuario'
            END,
            NOW()
        )
        ON CONFLICT (id) DO NOTHING;
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'handle_new_user: perfil insert failed: %', SQLERRM;
    END;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER create_profile_after_user_insert
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_user_metadata_update()
RETURNS TRIGGER AS $$
BEGIN
    BEGIN
        UPDATE public.perfiles
        SET
            nombre = COALESCE(
                (CASE WHEN NEW.raw_user_meta_data IS NOT NULL THEN NEW.raw_user_meta_data ->> 'nombre' END),
                nombre
            ),
            rol = CASE
                WHEN (
                    NEW.raw_user_meta_data IS NOT NULL
                    AND LOWER(NEW.raw_user_meta_data ->> 'rol') = 'entrenador'
                ) THEN 'entrenador'
                ELSE rol
            END
        WHERE id = NEW.id;
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'handle_user_metadata_update: update failed: %', SQLERRM;
    END;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER update_profile_after_user_update
AFTER UPDATE ON auth.users
FOR EACH ROW
WHEN (OLD.raw_user_meta_data IS DISTINCT FROM NEW.raw_user_meta_data)
EXECUTE FUNCTION public.handle_user_metadata_update();

CREATE OR REPLACE FUNCTION public.create_or_update_perfil_rpc(p_id UUID, p_nombre TEXT, p_rol TEXT)
RETURNS VOID AS $$
BEGIN
    INSERT INTO public.perfiles (id, nombre, rol, created_at)
    VALUES (
        p_id,
        p_nombre,
        CASE WHEN LOWER(p_rol) = 'entrenador' THEN 'entrenador' ELSE 'usuario' END,
        NOW()
    )
    ON CONFLICT (id) DO UPDATE
    SET
        nombre = COALESCE(EXCLUDED.nombre, public.perfiles.nombre),
        rol = CASE
            WHEN LOWER(EXCLUDED.rol) = 'entrenador' THEN 'entrenador'
            ELSE public.perfiles.rol
        END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.create_or_update_perfil_rpc(UUID, TEXT, TEXT) TO anon;

-- ============================================
-- RPC: Obtener rutinas pertenecientes a un plan (SECURITY DEFINER)
-- Devuelve las rutinas cuyos ids están en `planes_entrenamiento.rutinas_ids`
-- Esta función permite que clientes anon (o usuarios) obtengan los datos
-- de las rutinas de un plan aun cuando RLS en `rutinas` bloquearía
-- el acceso directo para usuarios que no están asignados a cada rutina.
-- ============================================
CREATE OR REPLACE FUNCTION public.get_rutinas_for_plan(p_plan_id INTEGER)
RETURNS TABLE(
    id INTEGER,
    entrenador_id UUID,
    nombre TEXT,
    descripcion TEXT,
    videos_urls TEXT[],
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT r.id, r.entrenador_id, r.nombre, r.descripcion, r.videos_urls, r.created_at
    FROM public.planes_entrenamiento p
    JOIN public.rutinas r ON r.id = ANY(p.rutinas_ids)
    WHERE p.id = p_plan_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_rutinas_for_plan(INTEGER) TO anon;
