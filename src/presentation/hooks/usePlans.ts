import { useEffect, useState } from 'react';
import { planService } from '../../data/services/planService';
import { PlanEntrenamiento } from '../../domain/entities/PlanEntrenamiento';
import { getPlans } from '../../domain/usecases/getPlans';

export const usePlans = (entrenadorId?: string) => {
  const [planes, setPlanes] = useState<PlanEntrenamiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPlans();
  }, [entrenadorId]);

  const loadPlans = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPlans(entrenadorId);
      setPlanes(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createPlan = async (
    entrenadorId: string,
    nombre: string,
    descripcion: string | null,
    rutinasIds: number[]
  ) => {
    try {
      const newPlan = await planService.createPlan(
        entrenadorId,
        nombre,
        descripcion,
        rutinasIds
      );
      setPlanes((prev) => [newPlan, ...prev]);
      return { success: true, data: newPlan };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updatePlan = async (id: number, updates: Partial<PlanEntrenamiento>) => {
    try {
      const updated = await planService.updatePlan(id, updates);
      setPlanes((prev) =>
        prev.map((p) => (p.id === id ? updated : p))
      );
      return { success: true, data: updated };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deletePlan = async (id: number) => {
    try {
      await planService.deletePlan(id);
      setPlanes((prev) => prev.filter((p) => p.id !== id));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    planes,
    loading,
    error,
    createPlan,
    updatePlan,
    deletePlan,
    refetch: loadPlans,
  };
};
