import { Session, User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { authService } from '../../data/services/authService';
import { perfilService } from '../../data/services/perfilService';
import { Perfil } from '../../domain/entities/Perfil';
import { loginUser } from '../../domain/usecases/loginUser';
import { registerUser } from '../../domain/usecases/registerUser';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.getSession().then((session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadPerfil(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = authService.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          await loadPerfil(session.user.id);
        } else {
          setPerfil(null);
          setLoading(false);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadPerfil = async (userId: string) => {
    try {
      const perfilData = await perfilService.getPerfil(userId);
      setPerfil(perfilData);
    } catch (error) {
      console.error('Error loading perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    const result = await loginUser(email, password);
    setLoading(false);
    return result;
  };

  const register = async (
    email: string,
    password: string,
    nombre: string,
    rol: 'entrenador' | 'usuario'
  ) => {
    setLoading(true);
    const result = await registerUser(email, password, nombre, rol);
    setLoading(false);
    return result;
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.signOut();
      setUser(null);
      setPerfil(null);
      setSession(null);
    } catch (error) {
      console.error('Error logging out:', error);
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    perfil,
    session,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };
};
