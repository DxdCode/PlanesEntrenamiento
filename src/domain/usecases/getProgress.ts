import { progresoService } from '../../data/services/progresoService';
import { Progreso } from '../entities/Progreso';

export const getProgress = async (usuarioId: string): Promise<Progreso[]> => {
  try {
    return await progresoService.getProgresos(usuarioId);
  } catch (error) {
    console.error('Error getting progress:', error);
    return [];
  }
};
