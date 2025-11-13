'use server';

import { z } from 'zod';
import { generateScript, GenerateScriptInput, GenerateScriptOutput } from '@/ai/flows/generate-script-from-idea';
import { suggestScriptImprovements, SuggestScriptImprovementsInput, SuggestScriptImprovementsOutput } from '@/ai/flows/suggest-script-improvements';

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
): Promise<ActionResponse<GenerateScriptOutput>> {
  const validation = generateScriptSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await generateScript(validation.data);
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
  input: SuggestScriptImprovementsInput
): Promise<ActionResponse<SuggestScriptImprovementsOutput>> {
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
