'use client';

import { useState } from 'react';
import type { AnalyzeCodeAndDisplayResultsOutput } from '@/ai/flows/analyze-code-and-display-results';
import { analyzeCodeAndDisplayResults } from '@/ai/flows/analyze-code-and-display-results';
import { useToast } from '@/hooks/use-toast';
import CodeEditorPanel from '@/components/get-started/code-editor-panel';
import ResultsPanel from '@/components/get-started/results-panel';

const supportedLanguages = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'go', label: 'Go' },
];

export default function GetStartedPage() {
  const [language, setLanguage] = useState(supportedLanguages[0].value);
  const [code, setCode] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalyzeCodeAndDisplayResultsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!code.trim()) {
      toast({
        title: 'Empty Code',
        description: 'Please enter some code to analyze.',
        variant: 'destructive',
      });
      return;
    }
    setIsLoading(true);
    setAnalysisResult(null); 
    try {
      const result = await analyzeCodeAndDisplayResults({ language, code });
      setAnalysisResult(result);
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: 'Analysis Failed',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-8 flex-grow">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full items-start">
        <CodeEditorPanel
          code={code}
          setCode={setCode}
          language={language}
          setLanguage={setLanguage}
          supportedLanguages={supportedLanguages}
          onAnalyze={handleAnalyze}
          isLoading={isLoading}
        />
        <ResultsPanel result={analysisResult} isLoading={isLoading} />
      </div>
    </div>
  );
}
