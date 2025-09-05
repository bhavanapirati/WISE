'use server';
/**
 * @fileOverview An AI agent for predicting future traffic patterns.
 *
 * - predictFutureTrafficPatterns - A function that handles the traffic prediction process.
 * - PredictFutureTrafficPatternsInput - The input type for the predictFutureTrafficPatterns function.
 * - PredictFutureTrafficPatternsOutput - The return type for the predictFutureTrafficPatterns function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictFutureTrafficPatternsInputSchema = z.object({
  historicalData: z.string().describe('Historical traffic data, including dates, times, and traffic volumes.'),
  currentConditions: z.string().describe('Current traffic conditions, including weather, incidents, and traffic volumes.'),
});
export type PredictFutureTrafficPatternsInput = z.infer<typeof PredictFutureTrafficPatternsInputSchema>;

const TrafficProbabilitySchema = z.enum(['low', 'medium', 'high']);

const PredictedTrafficPatternSchema = z.object({
  time: z.string().describe('The time for which the traffic pattern is predicted.'),
  location: z.string().describe('The location for which the traffic pattern is predicted.'),
  probability: TrafficProbabilitySchema.describe('The probability of the predicted traffic volume (low, medium, high).'),
  volumeEstimate: z.number().describe('Estimated traffic volume.'),
});

const PredictFutureTrafficPatternsOutputSchema = z.array(PredictedTrafficPatternSchema);
export type PredictFutureTrafficPatternsOutput = z.infer<typeof PredictFutureTrafficPatternsOutputSchema>;

export async function predictFutureTrafficPatterns(input: PredictFutureTrafficPatternsInput): Promise<PredictFutureTrafficPatternsOutput> {
  return predictFutureTrafficPatternsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictFutureTrafficPatternsPrompt',
  input: {schema: PredictFutureTrafficPatternsInputSchema},
  output: {schema: PredictFutureTrafficPatternsOutputSchema},
  prompt: `You are an expert traffic analyst. You will use historical traffic data and current conditions to predict future traffic patterns. Provide the predicted traffic patterns with associated probability estimates (low, medium, high).

Historical Data: {{{historicalData}}}
Current Conditions: {{{currentConditions}}}

Format your response as a JSON array of predicted traffic patterns, including time, location, probability (low, medium, high), and estimated traffic volume.`,
});

const predictFutureTrafficPatternsFlow = ai.defineFlow(
  {
    name: 'predictFutureTrafficPatternsFlow',
    inputSchema: PredictFutureTrafficPatternsInputSchema,
    outputSchema: PredictFutureTrafficPatternsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
