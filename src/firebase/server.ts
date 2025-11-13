import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { firebaseConfig } from '@/firebase/config';

function initializeAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  // This will use the GOOGLE_APPLICATION_CREDENTIALS environment variable
  // for authentication, which is automatically set in many Google Cloud environments.
  const app = initializeApp({
    // projectId is used by Genkit and other server-side tools
    projectId: firebaseConfig.projectId,
  });
  
  return app;
}

export const adminApp = initializeAdminApp();
export const firestore = getFirestore(adminApp);
export const auth = getAuth(adminApp);
