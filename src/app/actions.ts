'use server';

import { z } from 'zod';
import { generateScript, GenerateScriptInput } from '@/ai/flows/generate-script-from-idea';
import { suggestScriptImprovements } from '@/ai/flows/suggest-script-improvements';
import { headers } from 'next/headers';
import { firestore } from '@/firebase/admin';
import { auth } from 'firebase-admin';

const generateScriptSchema = z.object({
  scriptType: z.string(),
  tone: z.string(),
  platform: z.string(),
  idea: z.string(),
  duration: z.string(),
});

type ActionResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

async function getAuthToken() {
  const authorization = headers().get('Authorization');
  if (authorization?.startsWith('Bearer ')) {
    return authorization.split('Bearer ')[1];
  }
  return null;
}

async function getUser() {
  const token = await getAuthToken();
  if (!token || token === 'undefined') return null;
  try {
    return await auth().verifyIdToken(token);
  } catch (e) {
    console.error('Error verifying token:', e);
    return null;
  }
}

const FREE_SCRIPTS_PER_MONTH = 20;

export async function generateScriptAction(
  input: GenerateScriptInput
): Promise<ActionResponse<Awaited<ReturnType<typeof generateScript>>>> {
  const validation = generateScriptSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: 'Invalid input.' };
  }

  const user = await getUser();
  const ip = headers().get('x-forwarded-for') || 'unknown';

  if (user) {
    // Logged-in user
    const userDocRef = firestore.collection('users').doc(user.uid);
    const userDoc = await userDocRef.get();

    if (!userDoc.exists) {
      // First time for this logged-in user, create user doc
      await userDocRef.set({
        id: user.uid,
        name: user.name || user.email,
        email: user.email,
        plan: 'free',
        createdAt: new Date().toISOString(),
        freeScriptCount: FREE_SCRIPTS_PER_MONTH - 1,
      });
    } else {
      const userData = userDoc.data();
      const scriptCount = userData?.freeScriptCount ?? 0;
      if (scriptCount <= 0) {
        return { success: false, error: 'You have reached your monthly script limit.' };
      }
      await userDocRef.update({ freeScriptCount: scriptCount - 1 });
    }
  } else {
    // Anonymous user
    const usageQuery = await firestore.collection('freeScriptUsages').where('ipAddress', '==', ip).get();
    if (!usageQuery.empty) {
      return { success: false, error: 'You have already generated a free script. Please log in for more.' };
    }
  }

  try {
    const result = await generateScript(validation.data);
    const scriptId = firestore.collection('dummy').doc().id; // Generate a unique ID

    // Save script for logged-in users
    if (user) {
      const scriptRef = firestore.collection('users').doc(user.uid).collection('scripts').doc(scriptId);
      await scriptRef.set({
        ...validation.data,
        id: scriptId,
        userId: user.uid,
        content: result.script,
        createdAt: new Date().toISOString(),
        title: result.title,
        preview: result.description,
      });
    } else {
       // Log usage for anonymous user
      const usageRef = firestore.collection('freeScriptUsages').doc();
      await usageRef.set({
        id: usageRef.id,
        scriptId: scriptId, // This is a temporary reference as we don't save anonymous scripts
        timestamp: new Date().toISOString(),
        ipAddress: ip,
        userId: null,
      });
    }

    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    return { success: false, error: 'Failed to generate script. Please try again.' };
  }
}

const suggestImprovementsSchema = z.object({
  script: z.string(),
  script_type: z.string().default('N/A'),
  tone: z.string().default('N/A'),
  platform: z.string().default('N/A'),
  duration: z.string().default('N/A'),
  idea: z.string().default('N/A'),
});

export async function suggestScriptImprovementsAction(
  input: { script: string }
): Promise<ActionResponse<Awaited<ReturnType<typeof suggestScriptImprovements>>>> {
  const validation = suggestImprovementsSchema.safeParse(input);

  if (!validation.success) {
    return { success: false, error: 'Invalid script provided.' };
  }
  
  try {
    const result = await suggestScriptImprovements(validation.data);
    return { success: true, data: result };
  } catch (e) {
