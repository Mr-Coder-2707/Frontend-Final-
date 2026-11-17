"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Calculator,
  CirclePlay,
  FileText,
  Landmark,
  Leaf,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { navigate } from "@/lib/router";
import { Reveal } from "./reveal";

const CAPABILITY_ICONS = [Calculator, Sparkles, Landmark, FileText] as const;

export function LandingHero() {
  const { t, dir } = useI18n();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section id="top" className="relative overflow-hidden">
      {/* Scenic backdrop — Nile sunset behind a soft brand wash */}
      <Image
        src="/hero-nile.png"
        alt={t("landing.hero.bgAlt")}
        fill
        priority
        sizes="100vw"
        className="object-cover object-[center_35%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to ${
            dir === "rtl" ? "left" : "right"
          }, color-mix(in srgb, var(--background) 88%, transparent) 0%, color-mix(in srgb, var(--background) 62%, transparent) 34%, transparent 72%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background"
      />

      <div className="relative flex min-h-[92svh] flex-col">
        <div className="shell relative flex flex-1 flex-col justify-center pb-24 pt-28 sm:pb-32">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-forest-900/95 px-4 py-1.5 text-sm font-medium text-cream shadow-sm">
            <Leaf className="size-4" aria-hidden="true" />
            {t("landing.hero.badge")}
          </span>
          <h1 className="display mt-6 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-[64px]">
            {t("landing.hero.titleA")}{" "}
            <span className="text-forest-700">{t("landing.hero.titleB")}</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-foreground/75 sm:text-lg">
            {t("landing.hero.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              onClick={() => navigate("/register/type")}
              className="h-12 rounded-full px-6"
            >
              {t("landing.hero.getStarted")}
              <ArrowRight className="rtl-flip" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              onClick={() => setDemoOpen(true)}
              className="h-12 rounded-full bg-card px-6"
            >
              <CirclePlay className="size-5" aria-hidden="true" />
              {t("landing.hero.watchDemo")}
            </Button>
          </div>
          {/* Mascot sits inline on small screens */}
          <Image
            src="/mascot.png"
            alt={t("landing.hero.mascotAlt")}
            width={145}
            height={112}
            className="mx-auto mt-10 w-56 sm:hidden"
          />
          {/* Mascot — bottom-start anchored over the photo on larger screens */}
          <Image
            src="/mascot.png"
            alt={t("landing.hero.mascotAlt")}
            width={145}
            height={112}
            priority
            className="absolute bottom-0 end-0 hidden w-[300px] drop-shadow-xl sm:block lg:w-[380px]"
          />
        </div>

        {/* Key capabilities — raised over the photo's bottom edge */}
        <div className="shell relative z-10 pb-10 sm:pb-14">
          <div role="region" aria-label={t("landing.capabilities.title")} className="-mt-10">
            <h2 className="sr-only">{t("landing.capabilities.title")}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CAPABILITY_ICONS.map((Icon, index) => (
                <Reveal key={index} delay={index * 60} className="h-full">
                  <div className="flex h-full items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-forest-700">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        {t(`landing.capabilities.items.${index}.title`)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t(`landing.capabilities.items.${index}.desc`)}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Product walkthrough dialog */}
      <Dialog open={demoOpen} onOpenChange={setDemoOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="items-center text-center sm:items-center sm:text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent text-forest-700">
              <CirclePlay className="size-6" aria-hidden="true" />
            </span>
            <DialogTitle className="display pt-1 text-xl font-semibold">
              {t("landing.demo.title")}
            </DialogTitle>
            <DialogDescription>{t("landing.demo.desc")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:justify-center">
            <Button
              className="rounded-full"
              onClick={() => {
                setDemoOpen(false);
                navigate("/login");
              }}
            >
              {t("landing.hero.getStarted")}
              <ArrowRight className="rtl-flip" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              className="rounded-full bg-card"
              onClick={() => setDemoOpen(false)}
            >
              {t("common.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
