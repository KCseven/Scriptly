'use server';

import { z } from 'zod';
import { generateScript, GenerateScriptInput, suggestScriptImprovements } from '@/ai/flows/generate-script-from-idea';

// Although suggestScriptImprovements is in a separate file, the user prompt implies one backend API file.
// For simplicity of this structure, we'll keep the AI flow imports together.
import { suggestScriptImprovements as suggestImprovementsFlow, SuggestScriptImprovementsInput } from '@/ai/flows/suggest-script-improvements';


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

export async function generateScriptAction(
  input: GenerateScriptInput
): Promise<ActionResponse<Awaited<ReturnType<typeof generateScript>>>> {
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
  // For now, we'll use generic values for the improvement suggestions
  script_type: z.string().default('N/A'),
  tone: z.string().default('N/A'),
  platform: z.string().default('N/A'),
  duration: z.string().default('N/A'),
  idea: z.string().default('N/A'),
});

export async function suggestScriptImprovementsAction(
  input: { script: string }
): Promise<ActionResponse<Awaited<ReturnType<typeof suggestImprovementsFlow>>>> {
  const validation = suggestImprovementsSchema.safeParse(input);

  if (!validation.success) {
    return { success: false, error: 'Invalid script provided.' };
  }
  
  try {
    const result = await suggestImprovementsFlow(validation.data);
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    return { success: false, error: 'Failed to get improvements.' };
  }
}
