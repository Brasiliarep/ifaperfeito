import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  GoogleAuthProvider,
  updateProfile
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { auth } from '../firebaseConfig';

export type UserRole = 'Visitante' | 'Estudante' | 'Babalawo';
export type SubscriptionPlan = 'free' | 'student_monthly' | 'pro_monthly' | 'pro_semester' | 'pro_annual';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  plan: SubscriptionPlan;
  photoURL?: string;
  emailVerified?: boolean;
  validUntil?: string;
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Mensagens de erro em português
const ERROR_MESSAGES: Record<string, string> = {
  'auth/user-not-found': 'Usuário não encontrado. Verifique seu e-mail ou cadastre-se.',
  'auth/wrong-password': 'Senha incorreta. Tente novamente.',
  'auth/email-already-in-use': 'Este e-mail já está cadastrado. Tente fazer login.',
  'auth/invalid-email': 'E-mail inválido. Digite um endereço de e-mail válido.',
  'auth/weak-password': 'A senha é muito fraca. Use pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas falhas. Tente novamente mais tarde.',
  'auth/account-exists-with-different-credential': 'Este e-mail já está cadastrado com outro método de login.',
  'auth/operation-not-allowed': 'Este método de login não está habilitado. Entre em contato com o suporte.',
  'auth/unauthorized-domain': 'Este domínio não está autorizado para login. Entre em contato com o suporte.',
  'auth/popup-blocked': 'O navegador bloqueou a janela de login. Permita pop-ups para ifaoluwo.com e tente novamente.',
  'auth/popup-closed-by-user': 'A janela de login foi fechada. Tente novamente.',
  'auth/cancelled-popup-request': 'A solicitação de login foi cancelada. Tente novamente.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-login-credentials': 'E-mail ou senha incorretos.',
  'auth/invalid-api-key': 'A configuração de autenticação está inválida. Entre em contato com o suporte.',
  'auth/network-request-failed': 'Sem conexão com a internet. Verifique sua rede.',
  'auth/user-disabled': 'Esta conta foi desativada. Entre em contato com o suporte.',
  'auth/requires-recent-login': 'Sua sessão expirou. Faça login novamente.',
  'auth/invalid-verification-code': 'Código de verificação inválido.',
  'auth/invalid-verification-id': 'ID de verificação inválido.',
  'auth/missing-email': 'E-mail não informado.',
  'auth/missing-password': 'Senha não informada.',
};

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof FirebaseError) {
    return ERROR_MESSAGES[error.code] || 'Não foi possível autenticar. Tente novamente.';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Erro desconhecido ao tentar fazer login.';
};

export const signInWithGoogle = async (): Promise<AppUser> => {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  return mapFirebaseUser(user);
};

export const signInWithEmail = async (email: string, password: string): Promise<AppUser> => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return mapFirebaseUser(result.user);
};

export const registerWithEmail = async (email: string, password: string, name: string): Promise<AppUser> => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName: name });
  return mapFirebaseUser(result.user);
};

export const signOutUser = async (): Promise<void> => {
  await signOut(auth);
};

export const refreshAuthenticatedUser = async (): Promise<AppUser | null> => {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;
  await currentUser.getIdToken(true);
  return mapFirebaseUser(currentUser);
};

export const onAuthStateChange = (
  callback: (user: AppUser | null) => void,
  onError: (error: unknown) => void,
) => {
  return onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
    if (!firebaseUser) {
      callback(null);
      return;
    }

    void mapFirebaseUser(firebaseUser)
      .then(callback)
      .catch(onError);
  });
};

const mapFirebaseUser = async (user: FirebaseUser): Promise<AppUser> => {
  const idToken = await user.getIdToken();
  let response: Response;
  try {
    response = await fetch('/api/user-profile', {
      headers: { Authorization: `Bearer ${idToken}` },
      cache: 'no-store',
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Verifique sua internet e tente novamente.');
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Sua sessão expirou. Entre novamente.');
    }
    throw new Error('Não foi possível carregar seu perfil. Tente novamente.');
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error('Não foi possível validar seu perfil. Tente novamente.');
  }
  if (!data || typeof data !== 'object') {
    throw new Error('Não foi possível validar seu perfil. Tente novamente.');
  }
  const profile = data as Record<string, unknown>;
  const validPlans: SubscriptionPlan[] = ['student_monthly', 'pro_monthly', 'pro_semester', 'pro_annual'];
  const role: UserRole = profile.role === 'Babalawo' ? 'Babalawo' : 'Estudante';
  const plan = validPlans.find(validPlan => validPlan === profile.plan) || 'free';

  return {
    uid: user.uid,
    email: user.email || '',
    name: typeof profile.name === 'string' ? profile.name : user.displayName || user.email || 'Estudante',
    role,
    plan,
    photoURL: user.photoURL || undefined,
    emailVerified: user.emailVerified,
    validUntil: typeof profile.validUntil === 'string' ? profile.validUntil : undefined,
  };
};

export const setUserRole = (role: UserRole, plan: SubscriptionPlan = 'free') => {
  console.warn('setUserRole local foi desativado. A aprovação deve ser feita no Firestore pelo administrador.');
};

export const clearUserRole = () => {
  // Nenhum papel de acesso permanece em localStorage.
};

export const isAdmin = (user: AppUser | null): boolean => {
  return user?.role === 'Babalawo' || user?.uid === 'admin';
};

export const canAccessBabalawoFeatures = (user: AppUser | null): boolean => {
  return user?.role === 'Babalawo';
};

export const canAccessStudentFeatures = (user: AppUser | null): boolean => {
  return user?.role === 'Estudante' || user?.role === 'Babalawo';
};
