"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { Building2, Loader2, Monitor, Moon, Sun } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { settingsApi } from "@/lib/api/settings";
import { useI18n, useI18nStore, type DateFormat, type Lang } from "@/lib/i18n";
import { navigate } from "@/lib/router";
import { useSession } from "@/store/session";
import { SkinGrid } from "@/components/shared/skin-switcher";
import { cn } from "@/lib/utils";

const DATE_FORMATS: DateFormat[] = ["MMM DD, YYYY", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"];
const THEME_OPTIONS = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const;

export function SettingsPage() {
  const { t, lang, setLang, formatDate } = useI18n();
  const dateFormat = useI18nStore((s) => s.dateFormat);
  const setDateFormat = useI18nStore((s) => s.setDateFormat);
  const { theme, setTheme } = useTheme();
  const { user, setUser, logout } = useSession();
  const { toast } = useToast();

  const [tab, setTab] = useState("profile");
  const [name, setName] = useState(user?.name ?? "");
  const [changeOpen, setChangeOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileMut = useMutation({
    mutationFn: () => settingsApi.updateProfile({ name: name.trim() }),
    onSuccess: (updated) => {
      setUser(updated);
      toast({ title: t("settings.profile.saved") });
    },
    onError: () => toast({ title: t("common.error"), variant: "destructive" }),
  });

  const prefsMut = useMutation({
    mutationFn: settingsApi.updatePreferences,
    onSuccess: (updated) => setUser(updated),
    onError: () => toast({ title: t("common.error"), variant: "destructive" }),
  });

  if (!user) return null;

  const prefs = user.preferences ?? {};
  const notifications = (
    [
      { key: "notifyProduction" as const, title: t("settings.preferences.notifProduction"), desc: t("settings.preferences.notifProductionDesc") },
      { key: "notifyReport" as const, title: t("settings.preferences.notifReport"), desc: t("settings.preferences.notifReportDesc") },
      { key: "notifyInsights" as const, title: t("settings.preferences.notifInsights"), desc: t("settings.preferences.notifInsightsDesc") },
    ]
  );

  async function handleChangeCompany() {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  const companyFields = [
    { label: t("settings.company.fields.company"), value: user.company.name },
    { label: t("settings.company.fields.industry"), value: user.company.industry },
    { label: t("settings.company.fields.location"), value: user.company.location },
    { label: t("settings.company.fields.size"), value: user.company.size },
    { label: t("settings.company.fields.taxRegistration"), value: user.company.taxRegistration || "—" },
    { label: t("settings.company.fields.memberSince"), value: formatDate(user.company.createdAt) },
  ];

  return (
    <main className="px-4 lg:px-8 py-6">
      <PageHeader title={t("settings.title")} description={t("app.pageDescriptions.settings")} />

      <div className="mx-auto mt-6 max-w-3xl">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full">
            <TabsTrigger value="profile" className="flex-1">
              {t("settings.sections.profile")}
            </TabsTrigger>
            <TabsTrigger value="company" className="flex-1">
              {t("settings.sections.company")}
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex-1">
              {t("settings.sections.preferences")}
            </TabsTrigger>
          </TabsList>

          {/* ------------------------------------------------ Profile */}
          <TabsContent value="profile" className="mt-4">
            <section className="rounded-xl border bg-card p-6">
              <h2 className="display text-lg font-semibold tracking-tight">{t("settings.profile.title")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("settings.profile.subtitle")}</p>

              <form
                className="mt-5 space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (name.trim() !== user.name && !profileMut.isPending) profileMut.mutate();
                }}
              >
                <div className="space-y-2">
                  <Label htmlFor="settings-name">{t("settings.profile.fullName")}</Label>
                  <Input
                    id="settings-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="settings-email">{t("settings.profile.email")}</Label>
                  <Input id="settings-email" value={user.email} disabled aria-disabled="true" />
                  <p className="text-xs text-muted-foreground">{t("settings.profile.emailNote")}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="settings-role">{t("settings.profile.role")}</Label>
                    <Input
                      id="settings-role"
                      value={t(`settings.profile.roleNames.${user.role}`)}
                      disabled
                      aria-disabled="true"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="settings-dept">{t("settings.profile.department")}</Label>
                    <Input id="settings-dept" value={user.department} disabled aria-disabled="true" />
                  </div>
                </div>
                <div className="border-t border-border pt-4">
                  <Button
                    type="submit"
                    disabled={name.trim() === user.name || name.trim().length <= 1 || profileMut.isPending}
                  >
                    {profileMut.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
                    {t("common.saveChanges")}
                  </Button>
                </div>
              </form>
            </section>
          </TabsContent>

          {/* ------------------------------------------------ Company */}
          <TabsContent value="company" className="mt-4">
            <section className="rounded-xl border bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="display text-lg font-semibold tracking-tight">{t("settings.company.title")}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{t("settings.company.subtitle")}</p>
                </div>
                <Button variant="outline" onClick={() => setChangeOpen(true)}>
                  <Building2 aria-hidden="true" />
                  {t("settings.company.change")}
                </Button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 rounded-lg border border-border p-4">
                <p className="font-semibold">{user.company.name}</p>
                <StatusBadge status="ACTIVE" label={t("settings.company.active")} />
                <span className="text-xs text-muted-foreground">{t("settings.company.membership")}</span>
              </div>

              <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                {companyFields.map((f) => (
                  <div key={f.label} className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{f.label}</dt>
                    <dd className="mt-0.5 truncate font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </TabsContent>

          {/* ------------------------------------------------ Preferences */}
          <TabsContent value="preferences" className="mt-4">
            <section className="rounded-xl border bg-card p-6">
              <h2 className="display text-lg font-semibold tracking-tight">{t("settings.preferences.title")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("settings.preferences.subtitle")}</p>

              <div className="mt-5 space-y-6">
                {/* Appearance — theme skin */}
                <div>
                  <p className="text-sm font-medium">{t("settings.preferences.themeStyle")}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t("settings.preferences.themeStyleDesc")}</p>
                  <div className="mt-3">
                    <SkinGrid
                      onSelect={(skin) => {
                        prefsMut.mutate({ skin });
                        toast({ title: t("settings.preferences.saved") });
                      }}
                    />
                  </div>
                </div>

                {/* Appearance — light / dark mode */}
                <div>
                  <p className="text-sm font-medium">{t("settings.preferences.mode")}</p>
                  <div className="mt-2 inline-flex rounded-lg border border-border p-0.5">
                    {THEME_OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => setTheme(o.value)}
                        aria-pressed={theme === o.value}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors",
                          theme === o.value
                            ? "bg-card shadow-sm"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <o.icon className="size-4" aria-hidden="true" />
                        {t(`settings.preferences.${o.value}`)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language */}
                <div className="grid gap-2 sm:max-w-sm">
                  <Label htmlFor="settings-lang">{t("settings.preferences.language")}</Label>
                  <Select
                    value={lang}
                    onValueChange={(v) => {
                      setLang(v as Lang);
                      void settingsApi.updatePreferences({ language: v as Lang }).catch(() => undefined);
                    }}
                  >
                    <SelectTrigger id="settings-lang" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">{t("settings.preferences.languageEn")}</SelectItem>
                      <SelectItem value="ar">{t("settings.preferences.languageAr")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Date format */}
                <div className="grid gap-2 sm:max-w-sm">
                  <Label htmlFor="settings-df">{t("settings.preferences.dateFormat")}</Label>
                  <Select
                    value={dateFormat}
                    onValueChange={(v) => {
                      setDateFormat(v as DateFormat);
                      void settingsApi.updatePreferences({ dateFormat: v }).catch(() => undefined);
                    }}
                  >
                    <SelectTrigger id="settings-df" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DATE_FORMATS.map((f) => (
                        <SelectItem key={f} value={f}>
                          {f}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {t("settings.preferences.dateFormatExample", { example: formatDate(new Date()) })}
                  </p>
                </div>

                {/* Notifications */}
                <div>
                  <p className="text-sm font-medium">{t("settings.preferences.notifications")}</p>
                  <div className="mt-2 space-y-2">
                    {notifications.map((n) => (
                      <div
                        key={n.key}
                        className="flex items-center justify-between gap-4 rounded-lg border border-border p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{n.title}</p>
                          <p className="text-xs text-muted-foreground">{n.desc}</p>
                        </div>
                        <Switch
                          checked={prefs[n.key] ?? true}
                          onCheckedChange={(v) => {
                            prefsMut.mutate({ [n.key]: v });
                            toast({ title: t("settings.preferences.saved") });
                          }}
                          aria-label={n.title}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </TabsContent>
        </Tabs>
      </div>

      {/* Change company dialog */}
      <Dialog open={changeOpen} onOpenChange={setChangeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("settings.company.changeDialog.title")}</DialogTitle>
            <DialogDescription>{t("settings.company.changeDialog.desc")}</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border p-4">
            <p className="text-xs text-muted-foreground">{t("settings.company.changeDialog.current")}</p>
            <p className="mt-1 font-semibold">{user.company.name}</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setChangeOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleChangeCompany()}
              disabled={loggingOut}
            >
              {loggingOut && <Loader2 className="animate-spin" aria-hidden="true" />}
              {t("settings.company.changeDialog.logout")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
