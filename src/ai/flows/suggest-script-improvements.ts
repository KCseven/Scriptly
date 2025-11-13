'use server';

/**
 * @fileOverview A script improvement suggestion AI agent.
 *
 * - suggestScriptImprovements - A function that handles the script improvement suggestion process.
 * - SuggestScriptImprovementsInput - The input type for the suggestScriptImprovements function.
 * - SuggestScriptImprovementsOutput - The return type for the suggestScriptImprovements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestScriptImprovementsInputSchema = z.object({
  script: z.string().describe('The script to improve.'),
  script_type: z.string().describe('The type of the script.'),
  tone: z.string().describe('The tone of the script.'),
  platform: z.string().describe('The platform of the script.'),
  duration: z.string().describe('The duration of the script.'),
  idea: z.string().describe('The original idea for the script.'),
});
export type SuggestScriptImprovementsInput = z.infer<typeof SuggestScriptImprovementsInputSchema>;

const SuggestScriptImprovementsOutputSchema = z.object({
  improvements: z.string().describe('Suggestions for improving the script.'),
});
export type SuggestScriptImprovementsOutput = z.infer<typeof SuggestScriptImprovementsOutputSchema>;

export async function suggestScriptImprovements(input: SuggestScriptImprovementsInput): Promise<SuggestScriptImprovementsOutput> {
  return suggestScriptImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestScriptImprovementsPrompt',
  input: {schema: SuggestScriptImprovementsInputSchema},
  output: {schema: SuggestScriptImprovementsOutputSchema},
  prompt: `You are a professional script editor. Review the following script and suggest improvements to enhance its quality and effectiveness, considering the script type, tone, platform, duration, and original idea. Provide specific and actionable suggestions.

Script Type: {{{script_type}}}
Tone: {{{tone}}}
Platform: {{{platform}}}
Duration: {{{duration}}}
Idea: {{{idea}}}

Script:
{{{script}}}`,
});

const suggestScriptImprovementsFlow = ai.defineFlow(
  {
    name: 'suggestScriptImprovementsFlow',
    inputSchema: SuggestScriptImprovementsInputSchema,
    outputSchema: SuggestScriptImprovementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
