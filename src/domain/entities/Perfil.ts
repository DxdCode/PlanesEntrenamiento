export interface Perfil {
  id: string;
  nombre: string | null;
  rol: 'entrenador' | 'usuario';
  created_at: string;
}
