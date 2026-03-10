import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

// Para configurar o Firebase Admin, você precisará baixar o arquivo JSON de Service Account
// no console do Firebase (Project Settings > Service Accounts > Generate new private key).
// Por enquanto, usaremos variáveis de ambiente para simular a configuração básica.

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
    console.log('✅ Firebase Admin initialized');
  } catch (error) {
    console.error('❌ Firebase Admin initialization error:', error);
  }
}

export default admin;
