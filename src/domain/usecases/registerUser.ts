import { authService } from '../../data/services/authService';
import { perfilService } from '../../data/services/perfilService';

export const registerUser = async (
  email: string,
  password: string,
  nombre: string,
  rol: 'entrenador' | 'usuario'
) => {
  try {
    // Pass name and role in user metadata so the DB trigger can create a perfil
    // automatically when the auth user is created. This avoids RLS failures
    // when the client is not yet logged-in during registration.
    console.log('registerUser will call signUp with:', { email, nombre, rol });
    const authData = await authService.signUp(email, password, { nombre, rol });
    console.log('registerUser signUp returned:', authData);

    // Try to read the created perfil (trigger may have created it even if session is null)
    let perfil = null;
    try {
      if (authData?.user?.id) {
        // First try reading perfil table directly
        perfil = await perfilService.getPerfil(authData.user.id);

        // If perfil not present yet, call DB RPC to create/update it directly
        if (!perfil) {
          try {
            // call RPC to create or update perfil using anon/external RPC
            await (await import('../../data/services/supabaseClient')).supabase.rpc(
              'create_or_update_perfil_rpc',
              {
                p_id: authData.user.id,
                p_nombre: nombre,
                p_rol: rol,
              }
            );
            // load again
            perfil = await perfilService.getPerfil(authData.user.id);
          } catch (rpcErr) {
            console.warn('RPC create_or_update_perfil_rpc failed:', rpcErr);
          }
        }
      }
    } catch (err) {
      console.warn('Could not load perfil immediately after signup:', err);
    }

    return { success: true, data: authData, perfil };
  } catch (error: any) {
    // Log full error for debugging (inspect in Metro / device logs)
    console.error('registerUser error:', error);
    // Return as much info as possible to caller for UI display
    const errPayload = {
      message: error?.message || 'Unknown error',
      details: error?.details || error?.hint || null,
      status: error?.status || null,
    };
    return { success: false, error: errPayload };
  }
};
