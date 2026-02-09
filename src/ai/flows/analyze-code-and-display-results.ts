'use server';
/**
 * @fileOverview Analyzes code for errors, fixes them, and provides time and space complexity.
 *
 * - analyzeCodeAndDisplayResults - A function that handles the code analysis process.
 * - AnalyzeCodeAndDisplayResultsInput - The input type for the analyzeCodeAndDisplayResults function.
 * - AnalyzeCodeAndDisplayResultsOutput - The return type for the analyzeCodeAndDisplayResults function.
 */

import {ai} from '@/ai/genkit';
import { z } from 'zod';
import * as ts from 'typescript';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';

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
  // First attempt a lightweight local analysis (so users get concrete
  // diagnostic feedback without requiring an external AI key).
  try {
    const localResult = await runLocalAnalysis(input.language, input.code);
    if (localResult) return localResult;
  } catch (err) {
    console.error('Local analysis failed:', err);
  }

  // If local analysis didn't provide a result, fall back to calling the AI flow.
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return {
      status: 'correct',
      errors: [],
      fixed_code: input.code,
      time_complexity: 'Unknown (no API key, offline fallback)',
      space_complexity: 'Unknown (no API key, offline fallback)',
    };
  }

  return analyzeCodeAndDisplayResultsFlow(input);
}

async function runLocalAnalysis(language: string, code: string): Promise<AnalyzeCodeAndDisplayResultsOutput | null> {
  language = language?.toLowerCase?.() || '';
  if (language === 'javascript' || language === 'typescript' || language === 'ts' || language === 'js') {
    return analyzeJsTs(code, language === 'typescript' || language === 'ts');
  }

  if (language === 'python' || language === 'py') {
    return analyzePython(code);
  }

  if (language === 'java' || language === 'jav') {
    return analyzeJava(code);
  }

  // Generic bracket/parenthesis balancing check for other languages
  const bracketErrors = genericBracketCheck(code);
  if (bracketErrors.length > 0) {
    return {
      status: 'fixed',
      errors: bracketErrors,
      fixed_code: code,
      time_complexity: 'Unknown (local analyzer)',
      space_complexity: 'Unknown (local analyzer)',
    };
  }

  // No local checks available for this language
  return null;
}

function analyzeJsTs(code: string, isTs: boolean): AnalyzeCodeAndDisplayResultsOutput {
  const fileName = isTs ? 'file.ts' : 'file.js';
  const sourceFile = ts.createSourceFile(fileName, code, ts.ScriptTarget.ESNext, true);

  // Use TypeScript's parse diagnostics
  const syntactic = (ts as any).getSyntacticDiagnostics ? (ts as any).getSyntacticDiagnostics(sourceFile) : [];
  const allDiagnostics: any[] = syntactic || [];

  // Also perform a generic bracket check to catch simple unbalanced delimiters
  const bracketErrors = genericBracketCheck(code);
  if (bracketErrors.length > 0) {
    return {
      status: 'fixed',
      errors: bracketErrors,
      fixed_code: code,
      time_complexity: 'Unknown (local analyzer)',
      space_complexity: 'Unknown (local analyzer)',
    };
  }

  if (allDiagnostics.length === 0) {
    return {
      status: 'correct',
      errors: [],
      fixed_code: code,
      time_complexity: 'Unknown (local analyzer)',
      space_complexity: 'Unknown (local analyzer)',
    };
  }

  const errors: string[] = allDiagnostics.map(d => {
    const msg = ts.flattenDiagnosticMessageText(d.messageText, '\n');
    const { line, character } = d.file ? d.file.getLineAndCharacterOfPosition(d.start || 0) : { line: 0, character: 0 };
    return `Line ${line + 1}, Col ${character + 1}: ${msg}`;
  });

  return {
    status: 'fixed',
    errors,
    fixed_code: code,
    time_complexity: 'Unknown (local analyzer)',
    space_complexity: 'Unknown (local analyzer)',
  };
}

function analyzePython(code: string): AnalyzeCodeAndDisplayResultsOutput | null {
  try {
    const tmpDir = os.tmpdir();
    const tmpFile = path.join(tmpDir, `codex_analyze_${Date.now()}.py`);
    fs.writeFileSync(tmpFile, code, 'utf8');
    const res = spawnSync('python', ['-m', 'py_compile', tmpFile], { encoding: 'utf8' });
    fs.unlinkSync(tmpFile);
    if (res.status === 0) {
      return {
        status: 'correct',
        errors: [],
        fixed_code: code,
        time_complexity: 'Unknown (local analyzer)',
        space_complexity: 'Unknown (local analyzer)',
      };
    }

    const stderr = res.stderr || res.stdout || '';
    // py_compile error messages include filename and line
    const lines = stderr.split('\n').filter(Boolean);
    return {
      status: 'fixed',
      errors: lines,
      fixed_code: code,
      time_complexity: 'Unknown (local analyzer)',
      space_complexity: 'Unknown (local analyzer)',
    };
  } catch (err) {
    // If python isn't available or something fails, return null to let AI handle it
    return null;
  }
}

function analyzeJava(code: string): AnalyzeCodeAndDisplayResultsOutput | null {
  try {
    const m = code.match(/public\s+class\s+([A-Za-z_]\w*)/);
    const className = m ? m[1] : `Main${Date.now()}`;
    const tmpDir = os.tmpdir();
    const tmpFile = path.join(tmpDir, `${className}.java`);
    fs.writeFileSync(tmpFile, code, 'utf8');
    const res = spawnSync('javac', [tmpFile], { encoding: 'utf8' });
    // Try to remove generated class file if it exists
    const classFile = path.join(tmpDir, `${className}.class`);
    try { if (fs.existsSync(classFile)) fs.unlinkSync(classFile); } catch (e) {}
    try { fs.unlinkSync(tmpFile); } catch (e) {}
    if (res.status === 0) {
      return {
        status: 'correct',
        errors: [],
        fixed_code: code,
        time_complexity: 'Unknown (local analyzer)',
        space_complexity: 'Unknown (local analyzer)',
      };
    }
    const stderr = res.stderr || res.stdout || '';
    const lines = stderr.split('\n').filter(Boolean);

    // Attempt to auto-fix common issues
    let fixedCode = code;
    const lineErrorMap = new Map<number, string>();
    lines.forEach(line => {
      const match = line.match(/:(\d+):\s*(error|warning):\s*(.*)/i);
      if (match) {
        const lineNum = Number(match[1]);
        const msg = match[3];
        lineErrorMap.set(lineNum, msg);
      }
    });

    // Fix missing semicolons
    if (lineErrorMap.size > 0) {
      const codeLines = fixedCode.split(/\r?\n/);
      lineErrorMap.forEach((msg, lineNum) => {
        if (msg.includes("';' expected") && lineNum > 0 && lineNum <= codeLines.length) {
          const lineIdx = lineNum - 1;
          const line = codeLines[lineIdx];
          if (line && !line.trim().endsWith(';') && !line.trim().endsWith('{') && !line.trim().endsWith('}')) {
            codeLines[lineIdx] = line + ';';
          }
        }
      });
      fixedCode = codeLines.join('\n');
    }

    return {
      status: 'fixed',
      errors: lines,
      fixed_code: fixedCode,
      time_complexity: 'Unknown (local analyzer)',
      space_complexity: 'Unknown (local analyzer)',
    };
  } catch (err) {
    return null;
  }
}

function genericBracketCheck(code: string): string[] {
  const stack: { char: string; line: number; col: number }[] = [];
  const pairs: Record<string, string> = { '(': ')', '{': '}', '[': ']' };
  const opening = Object.keys(pairs);
  const closing = Object.values(pairs);
  const errors: string[] = [];

  const lines = code.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (opening.includes(ch)) {
        stack.push({ char: ch, line: i + 1, col: j + 1 });
      } else if (closing.includes(ch)) {
        if (stack.length === 0) {
          errors.push(`Unmatched closing '${ch}' at line ${i + 1}, col ${j + 1}`);
        } else {
          const last = stack.pop()!;
          if (pairs[last.char] !== ch) {
            errors.push(`Mismatched '${last.char}' (line ${last.line}) and '${ch}' (line ${i + 1})`);
          }
        }
      }
    }
  }

  while (stack.length > 0) {
    const last = stack.pop()!;
    errors.push(`Unclosed '${last.char}' from line ${last.line}, col ${last.col}`);
  }

  return errors;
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
