import { useEffect, useState } from 'react';
import { perfilService } from '../../data/services/perfilService';
import { Perfil } from '../../domain/entities/Perfil';

export const usePerfil = (userId: string | undefined) => {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    loadPerfil();
  }, [userId]);

  const loadPerfil = async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);
    try {
      const data = await perfilService.getPerfil(userId);
      setPerfil(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updatePerfil = async (updates: Partial<Perfil>) => {
    if (!userId) return;

    try {
      const updated = await perfilService.updatePerfil(userId, updates);
      setPerfil(updated);
      return { success: true, data: updated };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    perfil,
    loading,
    error,
    updatePerfil,
    refetch: loadPerfil,
  };
};
