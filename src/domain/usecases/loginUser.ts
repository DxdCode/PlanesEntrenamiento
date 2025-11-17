import { authService } from '../../data/services/authService';

export const loginUser = async (email: string, password: string) => {
  try {
    const data = await authService.signIn(email, password);
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
