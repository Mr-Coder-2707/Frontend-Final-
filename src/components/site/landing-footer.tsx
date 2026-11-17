"use client";

import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Music2,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { useI18n } from "@/lib/i18n";
import { Link, SectionLink } from "@/lib/router";
import { Reveal } from "./reveal";

const FOOTER_SECTIONS = [
  { id: "product", key: "landing.footer.nav.product" },
  { id: "solutions", key: "landing.footer.nav.solutions" },
  { id: "resources", key: "landing.footer.nav.resources" },
  { id: "pricing", key: "landing.footer.nav.pricing" },
  { id: "contact", key: "landing.footer.nav.contact" },
] as const;

const FOOTER_SOCIAL_ICONS = [
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  MessageCircle,
  Music2,
] as const;

export function LandingFooter() {
  const { t } = useI18n();

  return (
    <footer className="bg-forest-950 text-cream">
      <div className="shell pb-6 pt-12">
        <Reveal>
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Logo tone="light" />
              <p className="mt-4 max-w-xs text-sm text-cream/70">{t("landing.footer.tagline")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href="/login"
                className="text-sm text-cream/80 transition-colors hover:text-cream"
              >
                {t("landing.footer.login")}
              </Link>
              <Link
                href="/register/type"
                className="text-sm text-cream/80 transition-colors hover:text-cream"
              >
                {t("landing.footer.createAccount")}
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 flex flex-wrap justify-start gap-x-6 gap-y-2 lg:justify-end">
          {FOOTER_SECTIONS.map((section) => (
            <SectionLink
              key={section.id}
              id={section.id}
              className="text-sm text-cream/75 transition-colors hover:text-cream"
            >
              {t(section.key)}
            </SectionLink>
          ))}
        </div>

        <div className="mt-6 border-t border-cream/15 pt-6">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-cream/70">
            <li className="inline-flex items-center gap-2">
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              <a
                href="mailto:Carbona.info@gmail.com"
                className="transition-colors hover:text-cream"
              >
                Carbona.info@gmail.com
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <Phone className="size-4 shrink-0" aria-hidden="true" />
              <a href="tel:+201155328297" className="transition-colors hover:text-cream" dir="ltr">
                +20 11 55328297
              </a>
            </li>
            {FOOTER_SOCIAL_ICONS.map((Icon, index) => (
              <li key={index} className="inline-flex items-center gap-2">
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{t(`landing.contact.socials.${index}`)}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-8 text-xs text-cream/50">{t("landing.footer.copyright")}</p>
      </div>
    </footer>
  );
}
