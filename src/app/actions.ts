'use server';

import { z } from 'zod';
import { generateScript, GenerateScriptInput } from '@/ai/flows/generate-script-from-idea';
import { suggestScriptImprovements } from '@/ai/flows/suggest-script-improvements';
import { headers } from 'next/headers';
import {addDoc, collection, doc, getDoc, getDocs, query, updateDoc, where, writeBatch} from "firebase/firestore";
import {firestore} from "@/firebase/server";
import {auth} from "firebase-admin";

const generateScriptSchema = z.object({
  scriptType: z.string(),
  tone: z.string(),
  platform: z.string(),
  idea: z.string(),
  duration: z.string(),
  language: z.string(),
});

type ActionResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function generateScriptAction(
  input: GenerateScriptInput
): Promise<ActionResponse<Awaited<ReturnType<typeof generateScript>> & { scriptId: string }>> {
  const validation = generateScriptSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await generateScript(validation.data);
    const scriptId = doc(collection(firestore, 'dummy')).id;

    return { success: true, data: { ...result, scriptId } };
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
    console.error(e);
    return { success: false, error: 'Failed to get improvements.' };
  }
}
