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
export type SubscriptionPlan = 'free' | 'pro_semester' | 'pro_annual';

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
  'auth/popup-blocked': 'O navegador bloqueou a janela de login. Permita pop-ups para ifaoluwo.com e tente novamente.',
  'auth/popup-closed-by-user': 'A janela de login foi fechada. Tente novamente.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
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
    return ERROR_MESSAGES[error.code] || `Erro: ${error.message}`;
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

export const onAuthStateChange = (callback: (user: AppUser | null) => void) => {
  return onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
    if (firebaseUser) {
      callback(mapFirebaseUser(firebaseUser));
    } else {
      callback(null);
    }
  });
};

const mapFirebaseUser = (user: FirebaseUser): AppUser => {
  // Recuperar role e plano do localStorage (definidos após login admin/operacional)
  const savedRole = localStorage.getItem('ifa_user_role') as UserRole || 'Visitante';
  const savedPlan = localStorage.getItem('ifa_user_plan') as SubscriptionPlan || 'free';

  return {
    uid: user.uid,
    email: user.email || '',
    name: user.displayName || user.email || 'Visitante',
    role: savedRole,
    plan: savedPlan,
    photoURL: user.photoURL || undefined,
    emailVerified: user.emailVerified,
  };
};

export const setUserRole = (role: UserRole, plan: SubscriptionPlan = 'free') => {
  localStorage.setItem('ifa_user_role', role);
  localStorage.setItem('ifa_user_plan', plan);
};

export const clearUserRole = () => {
  localStorage.removeItem('ifa_user_role');
  localStorage.removeItem('ifa_user_plan');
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
