'use server';

/**
 * @fileOverview This file implements the Intelligent Signal Control flow.
 *
 * It allows the system to intelligently adjust traffic signal timings based on
 * real-time traffic conditions using an AI-powered tool, optimizing traffic flow
 * and minimizing congestion.
 *
 * @function adjustSignalTimings - Adjusts traffic signal timings based on real-time conditions.
 * @typedef {AdjustSignalTimingsInput} AdjustSignalTimingsInput - The input type for the adjustSignalTimings function.
 * @typedef {AdjustSignalTimingsOutput} AdjustSignalTimingsOutput - The return type for the adjustSignalTimings function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustSignalTimingsInputSchema = z.object({
  trafficData: z.string().describe('Real-time traffic data from sensors.'),
  signalTimingConstraints: z.string().describe('Constraints for signal timings, like maximum wait times.'),
});
export type AdjustSignalTimingsInput = z.infer<typeof AdjustSignalTimingsInputSchema>;

const AdjustSignalTimingsOutputSchema = z.object({
  adjustedSignalTimings: z.string().describe('New signal timings to optimize traffic flow.'),
  explanation: z.string().describe('Explanation of why the signal timings were adjusted.'),
});
export type AdjustSignalTimingsOutput = z.infer<typeof AdjustSignalTimingsOutputSchema>;

export async function adjustSignalTimings(input: AdjustSignalTimingsInput): Promise<AdjustSignalTimingsOutput> {
  return adjustSignalTimingsFlow(input);
}

const adjustSignalTimingsPrompt = ai.definePrompt({
  name: 'adjustSignalTimingsPrompt',
  input: {schema: AdjustSignalTimingsInputSchema},
  output: {schema: AdjustSignalTimingsOutputSchema},
  prompt: `You are an AI expert in traffic flow optimization.

  Based on the real-time traffic data and signal timing constraints, determine the optimal signal timings to minimize congestion and improve traffic flow.

  Traffic Data: {{{trafficData}}}
  Signal Timing Constraints: {{{signalTimingConstraints}}}

  Provide the adjusted signal timings and a detailed explanation of why these changes were made.
  `,
});

const adjustSignalTimingsFlow = ai.defineFlow(
  {
    name: 'adjustSignalTimingsFlow',
    inputSchema: AdjustSignalTimingsInputSchema,
    outputSchema: AdjustSignalTimingsOutputSchema,
  },
  async input => {
    const {output} = await adjustSignalTimingsPrompt(input);
    return output!;
  }
);
