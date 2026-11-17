"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CirclePlay, Leaf, Settings, Cpu, FileCheck2, ChartColumn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { HERO_CHIPS } from "@/lib/content";
import { DashboardMock } from "./mocks";

const CHIP_ICONS = {
  settings: Settings,
  cpu: Cpu,
  "file-check": FileCheck2,
  chart: ChartColumn,
} as const;

const ease = [0.21, 0.6, 0.35, 1] as const;

function Item({
  children,
  delay,
  y = 20,
}: {
  children: React.ReactNode;
  delay: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div>{children}</div>;
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

function DemoDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-12 rounded-lg border-border bg-card/70 px-5 text-[15px] font-semibold text-foreground hover:bg-card"
        >
          <CirclePlay className="size-5 text-forest-800" />
          Watch Demo
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl border-border bg-cream p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="display text-xl font-semibold">Carbona, at a glance</DialogTitle>
          <DialogDescription className="text-[15px] text-muted-foreground">
            One workspace to calculate, analyze, reduce and report your company&apos;s emissions.
          </DialogDescription>
        </DialogHeader>
        <DashboardMock />
      </DialogContent>
    </Dialog>
  );
}

export function Hero() {
  return (
    <div id="top" className="relative overflow-hidden bg-wave">
      {/* soft tonal wash, top-right — kept quiet */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 size-[560px] rounded-full bg-[radial-gradient(closest-side,var(--cream-deep),transparent)] opacity-60"
      />
      <div className="shell relative flex min-h-[calc(100svh-72px)] flex-col justify-center pb-10 pt-32 sm:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          {/* Copy */}
          <div className="max-w-2xl">
            <Item delay={0}>
              <span className="inline-flex items-center gap-2 rounded-full border border-border/90 bg-card/80 py-1.5 pl-3 pr-4 text-[13.5px] font-medium text-foreground/85 shadow-[0_1px_2px_rgba(22,36,27,0.04)]">
                <Leaf className="size-4 text-forest-700" aria-hidden />
                For a Cleaner, More Sustainable Egypt
              </span>
            </Item>

            <Item delay={0.08}>
              <h1 className="display mt-6 text-[2.5rem] font-semibold leading-[1.05] text-foreground sm:text-5xl lg:text-[3.4rem] xl:text-[3.9rem]">
                Turn your company&apos;s data into{" "}
                <span className="marker-highlight text-forest-800">real climate impact.</span>
              </h1>
            </Item>

            <Item delay={0.16}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Calculate, analyze, and reduce your carbon footprint with AI-powered
                insights, built for Egyptian businesses and a more sustainable future.
              </p>
            </Item>

            <Item delay={0.24}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button className="h-12 rounded-lg px-6 text-[15px] font-semibold" asChild>
                  <a href="#cta">
                    Get Started
                    <ArrowRight className="size-4.5" />
                  </a>
                </Button>
                <DemoDialog />
              </div>
            </Item>
          </div>

          {/* Globe */}
          <Item delay={0.2} y={26}>
            <figure className="relative mx-auto w-full max-w-[520px]">
              <Image
                src="/globe.png"
                alt="3D globe focused on Africa with a marker on Egypt"
                width={515}
                height={520}
                priority
                sizes="(max-width: 1024px) 80vw, 480px"
                className="mx-auto h-auto w-full max-w-[460px] animate-[globe-idle_9s_ease-in-out_infinite] motion-reduce:animate-none"
              />
              <figcaption className="mt-1 text-center font-mono text-[11px] tracking-[0.14em] text-muted-foreground/80">
                CAIRO · 30.044°N 31.235°E
              </figcaption>
            </figure>
          </Item>
        </div>

        {/* Feature chips */}
        <Item delay={0.35} y={24}>
          <ul className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {HERO_CHIPS.map((chip) => {
              const Icon = CHIP_ICONS[chip.icon];
              return (
                <li
                  key={chip.title}
                  className="hairline-card flex items-center gap-3.5 px-4 py-3.5 hover:border-border"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-forest-800">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold leading-tight text-foreground">
                      {chip.title}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
                      {chip.desc}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Item>
      </div>
    </div>
  );
}
