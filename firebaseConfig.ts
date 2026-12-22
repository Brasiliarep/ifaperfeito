import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { FIREBASE_WEB_CONFIG } from './src/config/firebasePublic';

const app = initializeApp(FIREBASE_WEB_CONFIG);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
