import { useEffect, useState } from 'react';
import { rutinaService } from '../../data/services/rutinaService';
import { Rutina } from '../../domain/entities/Rutina';
import { getRoutines } from '../../domain/usecases/getRoutines';
import { useAuth } from './useAuth';

export const useRoutines = (entrenadorId?: string) => {
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user, perfil } = useAuth();

  useEffect(() => {
    loadRoutines();
  }, [entrenadorId, user?.id, perfil?.rol]);

  const loadRoutines = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getRoutines(entrenadorId, user?.id, perfil?.rol as any);
      setRutinas(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createRoutine = async (
    entrenadorId: string,
    nombre: string,
    descripcion: string | null
  ) => {
    try {
      const newRutina = await rutinaService.createRutina(
        entrenadorId,
        nombre,
        descripcion
      );
      setRutinas((prev) => [newRutina, ...prev]);
      return { success: true, data: newRutina };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateRoutine = async (id: number, updates: Partial<Rutina>) => {
    try {
      const updated = await rutinaService.updateRutina(id, updates);
      setRutinas((prev) =>
        prev.map((r) => (r.id === id ? updated : r))
      );
      return { success: true, data: updated };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteRoutine = async (id: number) => {
    try {
      await rutinaService.deleteRutina(id);
      setRutinas((prev) => prev.filter((r) => r.id !== id));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    rutinas,
    loading,
    error,
    createRoutine,
    updateRoutine,
    deleteRoutine,
    refetch: loadRoutines,
  };
};
