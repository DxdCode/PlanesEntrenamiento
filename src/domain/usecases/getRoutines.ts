import { rutinaService } from '../../data/services/rutinaService';
import { Rutina } from '../entities/Rutina';

/**
 * Obtener rutinas según rol y parámetros:
 * - Si role === 'entrenador' y entrenadorId proporcionado -> rutinas del entrenador
 * - Si role === 'usuario' y userId proporcionado -> rutinas asignadas al usuario
 * - Si no hay user info -> devuelve todas (fallback, aunque RLS puede filtrar)
 */
export const getRoutines = async (
  entrenadorId?: string,
  userId?: string,
  role?: 'entrenador' | 'usuario'
): Promise<Rutina[]> => {
  try {
    if (role === 'entrenador' && entrenadorId) {
      return await rutinaService.getRutinasByEntrenador(entrenadorId);
    }

    if (role === 'usuario' && userId) {
      return await rutinaService.getRutinasForUsuario(userId);
    }

    // Fallback: obtener todas (RLS puede limitar lo que realmente retorna)
    return await rutinaService.getRutinas();
  } catch (error) {
    console.error('Error getting routines:', error);
    return [];
  }
};
