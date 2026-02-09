import type { AnalyzeCodeAndDisplayResultsOutput } from '@/ai/flows/analyze-code-and-display-results';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, Code, Cpu, Scale, Siren, ThumbsUp, Wand2 } from 'lucide-react';
import { CopyButton } from '../common/copy-button';

type ResultsPanelProps = {
  result: AnalyzeCodeAndDisplayResultsOutput | null;
  isLoading: boolean;
};

export default function ResultsPanel({ result, isLoading }: ResultsPanelProps) {
  if (isLoading) {
    return <LoadingState />;
  }

  if (!result) {
    return <InitialState />;
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Wand2 className="h-6 w-6 text-primary"/>
            Analysis Results
        </CardTitle>
        <CardDescription>
            Here's what our AI found in your code.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {result.status === 'correct' ? <CorrectState /> : <FixedState errors={result.errors} fixedCode={result.fixed_code} />}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ComplexityCard 
                icon={<Cpu className="h-6 w-6 text-primary"/>}
                title="Time Complexity"
                value={result.time_complexity}
            />
            <ComplexityCard 
                icon={<Scale className="h-6 w-6 text-primary"/>}
                title="Space Complexity"
                value={result.space_complexity}
            />
        </div>
      </CardContent>
    </Card>
  );
}

const LoadingState = () => (
  <Card>
    <CardHeader>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-5 w-64 mt-2" />
    </CardHeader>
    <CardContent className="space-y-6">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-32 w-full" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </CardContent>
  </Card>
);

const InitialState = () => (
  <div className="flex flex-col items-center justify-center h-full rounded-lg border-2 border-dashed border-border bg-card/50 p-8 text-center min-h-[400px]">
    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-card mb-4">
        <Code className="h-10 w-10 text-primary" />
    </div>
    <h3 className="text-xl font-semibold">Ready for Analysis</h3>
    <p className="mt-2 text-foreground/70">
      Paste your code, select the language, and click 'Analyze Code' to see the results here.
    </p>
  </div>
);

const CorrectState = () => (
    <Alert variant="default" className="bg-primary/10 border-primary/20">
        <ThumbsUp className="h-5 w-5 text-primary" />
        <AlertTitle className="text-lg font-semibold">Code is Correct!</AlertTitle>
        <AlertDescription className="text-foreground/80">
            No errors were found in your code. Great job!
        </AlertDescription>
    </Alert>
);

const FixedState = ({ errors, fixedCode }: { errors: string[]; fixedCode: string }) => (
    <div className="space-y-4">
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
            <Siren className="h-5 w-5 text-destructive" />
            <AlertTitle className="text-lg font-semibold">{errors.length} Error(s) Detected</AlertTitle>
            <AlertDescription>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-destructive-foreground/80">
                    {errors.map((error, index) => <li key={index}>{error}</li>)}
                </ul>
            </AlertDescription>
        </Alert>
        
        <div>
            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Corrected Code
            </h3>
            <div className="relative rounded-md bg-background/50 p-4 border">
                <CopyButton textToCopy={fixedCode} className="absolute top-2 right-2"/>
                <pre className="font-code text-sm overflow-x-auto">
                    <code>{fixedCode}</code>
                </pre>
            </div>
        </div>
    </div>
);

const ComplexityCard = ({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) => (
    <Card className="bg-card/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold font-code">{value}</div>
        </CardContent>
    </Card>
)
