"use client";

import * as React from "react";
import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, ArrowRight } from "lucide-react";
import { NAV } from "@/lib/content";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";

function MenuPanel({
  items,
}: {
  items: readonly { title: string; href: string; desc: string }[];
}) {
  return (
    <ul className="flex w-80 flex-col gap-1 p-2">
      {items.map((item) => (
        <li key={item.title}>
          <NavigationMenuLink asChild>
            <Link
              href={item.href}
              className="group block rounded-lg p-3 transition-colors hover:bg-secondary/70 focus:bg-secondary/70"
            >
              <span className="flex items-center justify-between text-sm font-semibold text-foreground">
                {item.title}
                <ArrowRight className="size-3.5 -translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
              </span>
              <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">
                {item.desc}
              </span>
            </Link>
          </NavigationMenuLink>
        </li>
      ))}
    </ul>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled
          ? "border-b border-border/80 bg-cream/90 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="shell flex h-[72px] items-center justify-between gap-4">
        <Link href="#top" aria-label="Carbona home" className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden lg:block">
          <NavigationMenu>
            <NavigationMenuList className="gap-0.5">
              {(["product", "solutions", "resources"] as const).map((key) => (
                <NavigationMenuItem key={key}>
                  <NavigationMenuTrigger className="bg-transparent px-3.5 text-[15px] font-medium text-foreground/85 data-[state=open]:bg-secondary/70 hover:bg-secondary/70 hover:text-foreground">
                    {NAV[key].label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <MenuPanel items={NAV[key].items} />
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ))}
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="#pricing"
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "bg-transparent px-3.5 text-[15px] font-medium text-foreground/85 hover:bg-secondary/70 hover:text-foreground"
                    )}
                  >
                    Pricing
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 lg:flex">
          <Button
            variant="outline"
            className="h-10 rounded-lg border-border bg-transparent px-4 text-[15px] font-semibold text-foreground/90 hover:bg-card hover:text-foreground"
            asChild
          >
            <a href="#cta">Log in</a>
          </Button>
          <Button className="h-10 rounded-lg px-4 text-[15px] font-semibold" asChild>
            <a href="#cta">
              Get Started
              <ArrowRight className="size-4" />
            </a>
          </Button>
        </div>

        {/* Mobile trigger */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="lg:hidden">
            <Button
              variant="outline"
              size="icon"
              className="size-10 rounded-lg border-border bg-card/60"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[300px] overflow-y-auto border-border bg-cream px-5 py-5 sm:w-[320px]"
          >
            <SheetTitle className="sr-only">Carbona menu</SheetTitle>
            <div className="flex items-center justify-between">
              <Logo size="sm" />
            </div>
            <nav aria-label="Mobile" className="mt-6 flex flex-col gap-5">
              {(["product", "solutions", "resources"] as const).map((key) => (
                <div key={key}>
                  <p className="eyebrow mb-2">{NAV[key].label}</p>
                  <ul className="flex flex-col">
                    {NAV[key].items.map((item) => (
                      <li key={item.title}>
                        <a
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex flex-col border-b border-border/60 py-2.5 text-[15px] font-medium text-foreground"
                        >
                          {item.title}
                          <span className="mt-0.5 text-[13px] font-normal text-muted-foreground">
                            {item.desc}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <a
                href="#pricing"
                onClick={() => setOpen(false)}
                className="text-[15px] font-semibold text-foreground"
              >
                Pricing
              </a>
            </nav>
            <div className="mt-6 flex flex-col gap-2">
              <Button variant="outline" className="h-11 rounded-lg" asChild>
                <a href="#cta" onClick={() => setOpen(false)}>
                  Log in
                </a>
              </Button>
              <Button className="h-11 rounded-lg" asChild>
                <a href="#cta" onClick={() => setOpen(false)}>
                  Get Started
                  <ArrowRight className="size-4" />
                </a>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
