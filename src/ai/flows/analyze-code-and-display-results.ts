'use server';
/**
 * @fileOverview Analyzes code for errors, fixes them, and provides time and space complexity.
 *
 * - analyzeCodeAndDisplayResults - A function that handles the code analysis process.
 * - AnalyzeCodeAndDisplayResultsInput - The input type for the analyzeCodeAndDisplayResults function.
 * - AnalyzeCodeAndDisplayResultsOutput - The return type for the analyzeCodeAndDisplayResults function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCodeAndDisplayResultsInputSchema = z.object({
  language: z.string().describe('The programming language of the code.'),
  code: z.string().describe('The code to analyze.'),
});
export type AnalyzeCodeAndDisplayResultsInput = z.infer<typeof AnalyzeCodeAndDisplayResultsInputSchema>;

const AnalyzeCodeAndDisplayResultsOutputSchema = z.object({
  status: z.enum(['correct', 'fixed']).describe('The status of the code analysis: correct if no errors were found, fixed if errors were corrected.'),
  errors: z.array(z.string()).describe('An array of errors found in the code, if any.'),
  fixed_code: z.string().describe('The corrected code, if errors were found.'),
  time_complexity: z.string().describe('The time complexity of the code.'),
  space_complexity: z.string().describe('The space complexity of the code.'),
});
export type AnalyzeCodeAndDisplayResultsOutput = z.infer<typeof AnalyzeCodeAndDisplayResultsOutputSchema>;

export async function analyzeCodeAndDisplayResults(input: AnalyzeCodeAndDisplayResultsInput): Promise<AnalyzeCodeAndDisplayResultsOutput> {
  return analyzeCodeAndDisplayResultsFlow(input);
}

const analyzeCodePrompt = ai.definePrompt({
  name: 'analyzeCodePrompt',
  input: {schema: AnalyzeCodeAndDisplayResultsInputSchema},
  output: {schema: AnalyzeCodeAndDisplayResultsOutputSchema},
  prompt: `You are an AI expert in code analysis and optimization.

  Analyze the given code for errors. If errors are found, fix them. Then, estimate the time and space complexity of the code after correction.

  Respond with a JSON object in the following format:
  {
    "status": "correct" | "fixed",
    "errors": ["error message 1", "error message 2", ...],
    "fixed_code": "corrected code here",
    "time_complexity": "O(n)",
    "space_complexity": "O(1)"
  }

  If no errors are found, the "status" should be "correct", the "errors" array should be empty, and the "fixed_code" should be the original code.

  Language: {{{language}}}
  Code: {{{code}}}
`,
});

const analyzeCodeAndDisplayResultsFlow = ai.defineFlow(
  {
    name: 'analyzeCodeAndDisplayResultsFlow',
    inputSchema: AnalyzeCodeAndDisplayResultsInputSchema,
    outputSchema: AnalyzeCodeAndDisplayResultsOutputSchema,
  },
  async input => {
    const {output} = await analyzeCodePrompt(input);
    return output!;
  }
);
