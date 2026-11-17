"use client";

import * as React from "react";
import { ArrowRight, Loader2, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Reveal } from "./reveal";

export function Cta() {
  const { toast } = useToast();
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast({
          title: "Something went wrong",
          description: data.error ?? "Please try again in a moment.",
          variant: "destructive",
        });
      } else {
        setDone(true);
        toast({
          title: "You're on the list",
          description: "Thank you — we'll be in touch about early access to Carbona.",
        });
      }
    } catch {
      toast({
        title: "Network error",
        description: "Please check your connection and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="cta" className="relative py-16 sm:py-24">
      <div className="shell">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-forest-800/40 bg-forest-800 px-6 py-12 text-center sm:px-12 sm:py-16">
            {/* texture + wash */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(250,241,222,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(250,241,222,0.07) 1px, transparent 1px)",
                backgroundSize: "44px 44px",
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-32 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(46,148,80,0.28),transparent)]"
            />

            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-cream/20 bg-cream/10">
                <Leaf className="size-5 text-cream" aria-hidden />
              </span>
              <h2 className="display mt-5 text-3xl font-semibold leading-[1.12] text-cream sm:text-4xl lg:text-[2.75rem]">
                Start turning data into{" "}
                <span className="text-cream/70">climate impact.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-cream/75 sm:text-lg">
                Request early access and bring accurate, AI-powered carbon
                accounting to your company.
              </p>

              {done ? (
                <p className="mx-auto mt-8 max-w-md rounded-xl border border-cream/20 bg-cream/10 px-5 py-4 text-[15px] font-medium text-cream">
                  Thank you — your request is in. We&apos;ll reach out shortly.
                </p>
              ) : (
                <form
                  onSubmit={onSubmit}
                  className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
                >
                  <label htmlFor="cta-email" className="sr-only">
                    Work email
                  </label>
                  <Input
                    id="cta-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Work email"
                    className="h-12 flex-1 rounded-lg border-cream/25 bg-cream/95 text-[15px] text-foreground placeholder:text-muted-foreground focus-visible:ring-cream/60"
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-12 rounded-lg bg-cream px-6 text-[15px] font-semibold text-forest-800 hover:bg-cream/90 disabled:opacity-70"
                  >
                    {loading ? (
                      <Loader2 className="size-4.5 animate-spin" aria-hidden />
                    ) : (
                      <>
                        Get Started
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </Button>
                </form>
              )}
              <p className="mt-4 font-mono text-[11px] tracking-[0.14em] text-cream/50">
                FREE TO START · NO CREDIT CARD
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
