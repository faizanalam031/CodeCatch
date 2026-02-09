import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="container flex flex-col items-center justify-center text-center px-4 py-16 md:py-24 lg:py-32">
      <div className="max-w-4xl">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl font-headline">
          Refine Your Code with the Power of <span className="text-primary">AI</span>
        </h1>
        <p className="mt-6 text-lg leading-8 text-foreground/80 sm:text-xl">
          AI-powered code error detection and optimization tool. Paste your code, get instant fixes, and understand its complexity.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Button asChild size="lg">
            <Link href="/get-started">
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/dashboard">
              Learn More
            </Link>
          </Button>
        </div>
        <div className="mt-16 flex flex-wrap justify-center gap-x-6 gap-y-4 text-foreground/60">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-primary" />
            <span>Error Detection</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-primary" />
            <span>Automatic Fixes</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-primary" />
            <span>Complexity Analysis</span>
          </div>
        </div>
      </div>
    </div>
  );
}
