import { asignacionService } from '../../data/services/asignacionService';

export const assignRoutine = async (
  usuarioId: string,
  entrenadorId: string | null,
  rutinaId: number
) => {
  try {
    const asignacion = await asignacionService.createAsignacion(
      usuarioId,
      entrenadorId,
      rutinaId,
      null
    );
    return { success: true, data: asignacion };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
