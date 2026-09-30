import Link from "next/link";
import {
  ArrowRight,
  Check,
  FolderGit2,
  MessageSquareCode,
  Sparkles,
} from "lucide-react";

import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const capabilities = [
  {
    icon: FolderGit2,
    title: "Your code, in context",
    description:
      "Connect a GitHub repository and explore answers grounded in the code you actually ship.",
  },
  {
    icon: MessageSquareCode,
    title: "Ask the useful questions",
    description:
      "Trace a request, understand an unfamiliar module, or find where a behavior lives.",
  },
  {
    icon: Check,
    title: "Follow every answer",
    description:
      "Clear citations point back to the files behind each response, so you can verify as you go.",
  },
];

export default function Home() {
  return (
    <div className="min-h-svh overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[34rem] bg-[radial-gradient(ellipse_at_top,oklch(from_var(--primary)_L_C_h/0.09),transparent_68%)]" />

      <header className="relative z-10 border-b border-border/70">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="DevPilot home">
            <DevPilotIcon className="size-8" />
            <span className="text-base font-semibold tracking-tight">DevPilot</span>
          </Link>

          <div className="flex items-center gap-2">
            <ModeToggle />
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              Sign in
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <section className="mx-auto flex max-w-3xl flex-col items-center pb-12 pt-20 text-center sm:pb-16 sm:pt-28">
          <div className="mb-7 flex size-16 items-center justify-center rounded-2xl border border-border/70 bg-card shadow-sm shadow-foreground/5">
            <DevPilotIcon className="size-12" />
          </div>

          <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-primary">
            <Sparkles className="size-4" />
            A better way into your codebase
          </p>
          <h1 className="font-heading text-4xl font-semibold tracking-tight sm:text-6xl">
            Meet your code where it is.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Connect GitHub, index a repository, and ask questions in plain language.
            DevPilot finds the relevant code and gives you answers with citations.
          </p>

          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 gap-2 px-5 shadow-sm"
              )}
            >
              Connect with GitHub
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#how-it-works"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 px-5"
              )}
            >
              See how it works
            </a>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Sign in securely with your GitHub account
          </p>
        </section>

        <section
          aria-label="DevPilot repository chat preview"
          className="mx-auto max-w-5xl overflow-hidden rounded-xl border border-border/80 bg-card shadow-xl shadow-foreground/5"
        >
          <div className="flex h-12 items-center justify-between border-b border-border/70 px-4 sm:px-5">
            <div className="flex items-center gap-2.5">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-rose-400/80" />
                <span className="size-2.5 rounded-full bg-amber-400/80" />
                <span className="size-2.5 rounded-full bg-emerald-500/80" />
              </div>
              <span className="hidden text-xs text-muted-foreground sm:inline">/</span>
              <span className="flex items-center gap-1.5 text-xs font-medium">
                <FolderGit2 className="size-3.5 text-primary" />
                acme / storefront
              </span>
            </div>
            <span className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground">
              main
            </span>
          </div>

          <div className="grid min-h-72 md:grid-cols-[1fr_1.05fr]">
            <div className="hidden border-r border-border/70 bg-muted/25 p-5 md:block">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">src / checkout</span>
                <span className="text-[11px] text-muted-foreground">TypeScript</span>
              </div>
              <pre className="overflow-hidden text-xs leading-6 text-muted-foreground"><code><span className="text-primary">export async function</span> createOrder(input) &#123;{"\n"}  <span className="text-primary">const</span> cart = <span className="text-foreground">await</span> getCart(input.userId);{"\n"}{"\n"}  <span className="text-primary">if</span> (!cart.items.length) &#123;{"\n"}    <span className="text-primary">throw new</span> EmptyCartError();{"\n"}  &#125;{"\n"}{"\n"}  <span className="text-primary">return</span> orderRepository.create(&#123;{"\n"}    items: cart.items,{"\n"}    total: calculateTotal(cart),{"\n"}  &#125;);{"\n"}&#125;</code></pre>
            </div>

            <div className="flex flex-col p-4 sm:p-6">
              <div className="mb-5 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <MessageSquareCode className="size-4 text-primary" />
                Ask about this repository
              </div>
              <div className="ml-auto max-w-[90%] rounded-lg bg-muted px-3.5 py-2.5 text-sm leading-6">
                Where is an order created, and how is its total calculated?
              </div>
              <div className="mt-5 flex items-start gap-3">
                <DevPilotIcon className="mt-0.5 size-7" />
                <div className="min-w-0">
                  <p className="text-sm leading-6">
                    Orders are created in <code className="rounded bg-muted px-1 py-0.5 text-xs">createOrder</code> after the user&apos;s cart is loaded. The total is calculated from the cart before the order is saved.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground">
                      <FolderGit2 className="size-3" />
                      src/checkout/orders.ts:18
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground">
                      <FolderGit2 className="size-3" />
                      src/checkout/totals.ts:6
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-auto flex items-center gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                <Check className="size-3.5 text-emerald-600" />
                Answer grounded in your repository
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-5xl pb-20 pt-16 sm:pb-24 sm:pt-20">
          <div className="mb-8 max-w-lg">
            <p className="text-sm font-medium text-primary">From repo to answer</p>
            <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Less searching. More understanding.
            </h2>
          </div>
          <div className="grid gap-8 border-t border-border/70 pt-7 md:grid-cols-3 md:gap-10">
            {capabilities.map(({ icon: Icon, title, description }, index) => (
              <article key={title} className="flex gap-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
                  <Icon className="size-4" />
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground">0{index + 1}</p>
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-8">
          <span className="flex items-center gap-2">
            <DevPilotIcon className="size-5" />
            DevPilot
          </span>
          <span>Understand your code, one question at a time.</span>
        </div>
      </footer>
    </div>
  );
}