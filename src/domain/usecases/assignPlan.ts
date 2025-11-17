import { asignacionService } from '../../data/services/asignacionService';

export const assignPlan = async (
  usuarioId: string,
  entrenadorId: string | null,
  planId: number
) => {
  try {
    const asignacion = await asignacionService.createAsignacion(
      usuarioId,
      entrenadorId,
      null,
      planId
    );
    return { success: true, data: asignacion };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
