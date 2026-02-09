import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu, Languages, Rocket, Wand2 } from "lucide-react";

const features = [
  {
    icon: <Wand2 className="h-8 w-8 text-primary" />,
    title: "Instant Error Detection",
    description: "Our AI model scans your code for syntax and logical errors in real-time.",
  },
  {
    icon: <Rocket className="h-8 w-8 text-primary" />,
    title: "Automatic Code Correction",
    description: "Get smart, context-aware suggestions to fix bugs and improve code quality.",
  },
  {
    icon: <Cpu className="h-8 w-8 text-primary" />,
    title: "Complexity Analysis",
    description: "Understand the efficiency of your code with Time and Space complexity estimations.",
  },
  {
    icon: <Languages className="h-8 w-8 text-primary" />,
    title: "Multi-Language Support",
    description: "Analyze code in popular languages like Python, JavaScript, Java, and more.",
  },
];

const steps = [
  {
    title: "Select Your Language",
    description: "Choose your programming language from the dropdown menu.",
  },
  {
    title: "Paste Your Code",
    description: "Write or paste your code snippet into the provided editor.",
  },
  {
    title: "Analyze",
    description: "Click the 'Analyze Code' button to let our AI work its magic.",
  },
  {
    title: "Get Results",
    description: "View the analysis, including errors, fixes, and complexity metrics.",
  },
];

export default function DashboardPage() {
  return (
    <div className="container py-12 md:py-16">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight font-headline">Features Overview</h1>
        <p className="mt-4 text-lg text-foreground/70">
          Discover how CodeRefine AI transforms your coding workflow.
        </p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <Card key={feature.title} className="text-center hover:border-primary/50 transition-colors">
            <CardHeader>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                {feature.icon}
              </div>
              <CardTitle>{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-20 text-center max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold tracking-tight font-headline">How It Works</h2>
        <p className="mt-4 text-lg text-foreground/70">
          A simple, four-step process to refine your code.
        </p>
      </div>
      
      <div className="mt-12 max-w-2xl mx-auto">
        <ul className="space-y-12">
          {steps.map((step, index) => (
            <li key={step.title} className="flex items-start">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary">
                <span className="font-bold text-primary">{index + 1}</span>
              </div>
              <div className="ml-6">
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-foreground/70">{step.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
