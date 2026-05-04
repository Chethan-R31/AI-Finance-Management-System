import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Sparkles, ShieldCheck, LineChart, ArrowRight } from "lucide-react";

const features = [
  {
    title: "AI Insights",
    description:
      "Understand spending patterns instantly and surface actions that improve your financial health.",
    icon: Sparkles,
  },
  {
    title: "Smart Planning",
    description:
      "Set goals, track budgets, and let automation keep everything aligned without spreadsheets.",
    icon: LineChart,
  },
  {
    title: "Secure Foundations",
    description:
      "Your data stays on your device today. Bring your own backend when you are ready for production.",
    icon: ShieldCheck,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/40 text-foreground">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 lg:px-10">
          <div className="text-2xl font-semibold tracking-tight">FinanceAI</div>
          <nav className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="px-5">
                Log in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="px-5">
                Sign up
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto flex w-full max-w-5xl flex-col items-center px-6 pb-20 pt-24 text-center md:pt-28">
          <span className="rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
            Personal Finance, Reimagined with AI
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Make confident money moves with intelligent automation
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-muted-foreground">
            FinanceAI brings all of your accounts, goals, and insights together
            in one beautiful experience. Explore the dashboard, track
            transactions, and plan the future without waiting for backend
            integration.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="gap-2">
                Get started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">
                Already onboard? Log in
              </Button>
            </Link>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-6 px-6 pb-24 md:grid-cols-3 lg:px-10">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-3xl border border-border/60 bg-background/80 p-8 shadow-sm transition hover:border-primary/50 hover:shadow-lg"
            >
              <feature.icon className="h-10 w-10 text-primary" />
              <h3 className="mt-6 text-xl font-semibold">{feature.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </section>

        <section
          id="connect"
          className="bg-primary/5 py-20 text-primary-foreground/90"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-6 text-center lg:px-10">
            <h2 className="text-3xl font-semibold text-foreground">
              Connect with clarity
            </h2>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Bring every account together and let our AI co-pilot surface the
              next best step—so you can focus on decisions, not data entry.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="gap-2">
                  Start for free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">
                  Preview the dashboard
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}



