'use server';

/**
 * @fileOverview Generates a script based on user-provided idea, script type, tone, and platform.
 *
 * - generateScript - A function that generates the script.
 * - GenerateScriptInput - The input type for the generateScript function.
 * - GenerateScriptOutput - The return type for the generateScript function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateScriptInputSchema = z.object({
  scriptType: z.string().describe('The type of script to generate (e.g., Ad Copy, YouTube Intro, Short Film, Reel).'),
  tone: z.string().describe('The tone of the script (e.g., Funny, Emotional, Professional, Cinematic).'),
  platform: z.string().describe('The platform for the script (e.g., YouTube, Instagram, TikTok, Ad).'),
  idea: z.string().describe('The main idea or keywords for the script.'),
  duration: z.string().describe('The desired duration of the script (e.g., 15s, 30s, 1 min).'),
  language: z.string().describe('The language for the script (e.g., English, Hindi, Spanish).'),
});
export type GenerateScriptInput = z.infer<typeof GenerateScriptInputSchema>;

const GenerateScriptOutputSchema = z.object({
  title: z.string().describe('The title of the generated script.'),
  description: z.string().describe('A short description of the script.'),
  script: z.string().describe('The full script content.'),
});
export type GenerateScriptOutput = z.infer<typeof GenerateScriptOutputSchema>;

export async function generateScript(input: GenerateScriptInput): Promise<GenerateScriptOutput> {
  return generateScriptFlow(input);
}

const generateScriptPrompt = ai.definePrompt({
  name: 'generateScriptPrompt',
  input: {schema: GenerateScriptInputSchema},
  output: {schema: GenerateScriptOutputSchema},
  prompt: `You are a professional screenwriter. Write a {{tone}} {{scriptType}} script for {{platform}} in {{language}}. Duration: {{duration}}. Base it on this idea: '{{idea}}'. Output a cinematic format script with a title, short description, and the script itself.

Make sure that the title, description and script are clearly identified.
`,
});

const generateScriptFlow = ai.defineFlow(
  {
    name: 'generateScriptFlow',
    inputSchema: GenerateScriptInputSchema,
    outputSchema: GenerateScriptOutputSchema,
  },
  async input => {
    const {output} = await generateScriptPrompt(input);
    return output!;
  }
);
