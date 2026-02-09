import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Rocket } from 'lucide-react';

type CodeEditorPanelProps = {
  code: string;
  setCode: (code: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  supportedLanguages: { value: string; label: string }[];
  onAnalyze: () => void;
  isLoading: boolean;
};

export default function CodeEditorPanel({
  code,
  setCode,
  language,
  setLanguage,
  supportedLanguages,
  onAnalyze,
  isLoading,
}: CodeEditorPanelProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Code Editor</CardTitle>
        <Select value={language} onValueChange={setLanguage} disabled={isLoading}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select Language" />
          </SelectTrigger>
          <SelectContent>
            {supportedLanguages.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow gap-4">
        <Textarea
          placeholder={`// Paste your ${supportedLanguages.find(l => l.value === language)?.label} code here...`}
          className="font-code flex-grow w-full h-[50vh] min-h-[400px] lg:h-auto resize-none bg-background/50 text-base"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          disabled={isLoading}
        />
        <Button onClick={onAnalyze} disabled={isLoading} size="lg">
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <Rocket className="mr-2 h-5 w-5" />
          )}
          {isLoading ? 'Analyzing...' : 'Analyze Code'}
        </Button>
      </CardContent>
    </Card>
  );
}
