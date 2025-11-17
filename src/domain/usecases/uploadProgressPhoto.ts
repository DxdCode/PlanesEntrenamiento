import { progresoService } from '../../data/services/progresoService';
import { storageService } from '../../data/services/storageService';

export const uploadProgressPhoto = async (
  fileUri: string,
  usuarioId: string,
  rutinaId: number | null,
  pesoCorporal: number | null,
  notas: string | null
) => {
  try {
    const fotoUrl = await storageService.uploadImage(fileUri, 'progreso-fotos');
    
    const progreso = await progresoService.createProgreso(
      usuarioId,
      rutinaId,
      new Date().toISOString(),
      pesoCorporal,
      fotoUrl,
      notas
    );

    return { success: true, data: progreso };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
