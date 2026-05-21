"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";

import { CozySkyOverlay } from "@/components/CozySkyOverlay";
import { ModeToggle } from "@/components/ModeToggle";
import { PageModeTransition } from "@/components/PageModeTransition";
import { Button } from "@/components/ui/button";
import { useUIMode } from "@/context/UIModeContext";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/habits", label: "Habits" },
  { href: "/couple/connect", label: "Couple" },
  { href: "/rewards", label: "Rewards" },
  { href: "/quests", label: "Quests" },
  { href: "/memories", label: "Memories" },
  { href: "/pet", label: "Pet" },
  { href: "/profile", label: "Profile" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isDev, soundEnabled, toggleSound } = useUIMode();
  const [isSignedIn, setIsSignedIn] = useState(false);
  const isAuthRoute = pathname.startsWith("/auth");

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) setIsSignedIn(Boolean(data.session));
      if (data.session?.user.id) {
        supabase
          .from("profiles")
          .update({ last_active: new Date().toISOString() })
          .eq("id", data.session.user.id)
          .then();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(Boolean(session));
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/auth/login");
  }

  return (
    <div
      className={cn(
        "relative min-h-screen overflow-hidden text-foreground",
        isDev ? "bg-background" : "bg-transparent",
      )}
    >
      <CozySkyOverlay />
      <header
        className={cn(
          "sticky top-0 z-40 border-b backdrop-blur",
          isDev
            ? "border-border bg-black/90 font-mono"
            : "rounded-b-[2rem] border-pink-100 bg-white/86 shadow-[0_10px_30px_rgba(255,182,193,0.18)] backdrop-blur-xl",
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className={cn(
              "text-lg font-bold",
              isDev ? "font-mono uppercase tracking-[0.2em]" : "font-['Pacifico'] text-pink-600",
            )}
          >
            {isDev ? "DEV_DISCIPLINE" : "Mauli Mode"}
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-2">
            {!isAuthRoute && (
              <>
              {navItems.map((item) => (
                <Button
                  key={item.href}
                  asChild
                  variant={pathname === item.href ? "secondary" : "ghost"}
                  size="sm"
                >
                  <Link
                    href={item.href}
                    className={cn(
                      isDev ? "font-mono" : "font-sans",
                      pathname === item.href && "font-semibold",
                    )}
                  >
                    {item.label}
                  </Link>
                </Button>
              ))}
              </>
            )}
            {isDev && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={toggleSound}
                aria-label={soundEnabled ? "Disable sound" : "Enable sound"}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
                {soundEnabled ? "SND_ON" : "SND_OFF"}
              </Button>
            )}
            <ModeToggle />
              {isSignedIn && (
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              )}
            </nav>
          </div>
      </header>
      <div className="relative z-10">
        <PageModeTransition>{children}</PageModeTransition>
      </div>
    </div>
  );
}
