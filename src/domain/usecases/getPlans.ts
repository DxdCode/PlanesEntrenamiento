import { planService } from '../../data/services/planService';
import { PlanEntrenamiento } from '../entities/PlanEntrenamiento';

export const getPlans = async (entrenadorId?: string): Promise<PlanEntrenamiento[]> => {
  try {
    if (entrenadorId) {
      return await planService.getPlanesByEntrenador(entrenadorId);
    }
    return await planService.getPlanes();
  } catch (error) {
    console.error('Error getting plans:', error);
    return [];
  }
};
