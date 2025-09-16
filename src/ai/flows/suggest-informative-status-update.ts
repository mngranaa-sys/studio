'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting informative status updates for equipment breakdowns.
 *
 * It uses the history of activity logs and previous status updates to generate a descriptive status update.
 * - suggestInformativeStatusUpdate - A function that suggests a status update.
 * - SuggestInformativeStatusUpdateInput - The input type for the suggestInformativeStatusUpdate function.
 * - SuggestInformativeStatusUpdateOutput - The return type for the suggestInformativeStatusUpdate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestInformativeStatusUpdateInputSchema = z.object({
  activityLogHistory: z
    .string()
    .describe(
      'A history of activity logs related to the equipment breakdown.'
    ),
  previousStatusUpdates: z
    .string()
    .describe('A history of previous status updates for the breakdown.'),
  currentStatus: z
    .string()
    .describe('The current status of the breakdown.'),
});
export type SuggestInformativeStatusUpdateInput = z.infer<
  typeof SuggestInformativeStatusUpdateInputSchema
>;

const SuggestInformativeStatusUpdateOutputSchema = z.object({
  suggestedUpdate: z
    .string()
    .describe(
      'A suggested status update that is more informative and descriptive.'
    ),
});
export type SuggestInformativeStatusUpdateOutput = z.infer<
  typeof SuggestInformativeStatusUpdateOutputSchema
>;

export async function suggestInformativeStatusUpdate(
  input: SuggestInformativeStatusUpdateInput
): Promise<SuggestInformativeStatusUpdateOutput> {
  return suggestInformativeStatusUpdateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestInformativeStatusUpdatePrompt',
  input: {schema: SuggestInformativeStatusUpdateInputSchema},
  output: {schema: SuggestInformativeStatusUpdateOutputSchema},
  prompt: `You are an expert maintenance status updater. Based on the activity log history, previous status updates, and current status, suggest a more informative and descriptive status update.

Activity Log History:
{{activityLogHistory}}

Previous Status Updates:
{{previousStatusUpdates}}

Current Status:
{{currentStatus}}

Suggested Update:`,
});

const suggestInformativeStatusUpdateFlow = ai.defineFlow(
  {
    name: 'suggestInformativeStatusUpdateFlow',
    inputSchema: SuggestInformativeStatusUpdateInputSchema,
    outputSchema: SuggestInformativeStatusUpdateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
