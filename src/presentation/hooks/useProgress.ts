import { useEffect, useState } from 'react';
import { progresoService } from '../../data/services/progresoService';
import { Progreso } from '../../domain/entities/Progreso';
import { getProgress } from '../../domain/usecases/getProgress';

export const useProgress = (usuarioId: string | undefined) => {
  const [progresos, setProgresos] = useState<Progreso[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (usuarioId) {
      loadProgress();
    }
  }, [usuarioId]);

  const loadProgress = async () => {
    if (!usuarioId) return;

    setLoading(true);
    setError(null);
    try {
      const data = await getProgress(usuarioId);
      setProgresos(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createProgress = async (
    rutinaId: number | null,
    fecha: string,
    pesoCorporal: number | null,
    fotoUrl: string | null,
    notas: string | null
  ) => {
    if (!usuarioId) return { success: false, error: 'Usuario no identificado' };

    try {
      const newProgreso = await progresoService.createProgreso(
        usuarioId,
        rutinaId,
        fecha,
        pesoCorporal,
        fotoUrl,
        notas
      );
      setProgresos((prev) => [newProgreso, ...prev]);
      return { success: true, data: newProgreso };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateProgress = async (id: number, updates: Partial<Progreso>) => {
    try {
      const updated = await progresoService.updateProgreso(id, updates);
      setProgresos((prev) =>
        prev.map((p) => (p.id === id ? updated : p))
      );
      return { success: true, data: updated };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteProgress = async (id: number) => {
    try {
      await progresoService.deleteProgreso(id);
      setProgresos((prev) => prev.filter((p) => p.id !== id));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    progresos,
    loading,
    error,
    createProgress,
    updateProgress,
    deleteProgress,
    refetch: loadProgress,
  };
};
