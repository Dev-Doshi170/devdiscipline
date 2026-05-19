"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace("/dashboard");
      } else {
        setChecking(false);
      }
    });
  }, [router]);

  if (checking) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <p className="font-mono text-sm text-muted-foreground">Loading...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center px-4 py-16 sm:px-6 lg:px-8">
      <Card className="w-full overflow-hidden border-primary/20 bg-card/80">
        <CardContent className="grid gap-8 p-8 md:grid-cols-[1.2fr_0.8fr] md:p-12">
          <section className="space-y-6">
            <p className="font-mono text-sm uppercase tracking-[0.3em] text-primary">
              Habit tracker
            </p>
            <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
              Build streaks and earn points one day at a time.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Track your daily habits, mark completion on a clean monthly grid,
              and visualize your consistency with points and completion charts.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/auth/register">Create account</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/auth/login">Log in</Link>
              </Button>
            </div>
          </section>
          <section className="rounded-2xl border border-border bg-muted/40 p-5 font-mono text-sm">
            <div className="mb-4 flex items-center justify-between text-muted-foreground">
              <span>May</span>
              <span>Streak: 7</span>
            </div>
            {["Read", "Run", "Ship"].map((habit, rowIndex) => (
              <div key={habit} className="mb-3 grid grid-cols-[4rem_repeat(7,1fr)] gap-2">
                <span className="text-muted-foreground">{habit}</span>
                {Array.from({ length: 7 }, (_, index) => (
                  <span
                    key={index}
                    className="grid aspect-square place-items-center rounded border border-border bg-background text-xs"
                    style={{
                      backgroundColor:
                        index <= rowIndex + 3 ? "#6366f1" : undefined,
                    }}
                  >
                    {index <= rowIndex + 3 ? "✓" : ""}
                  </span>
                ))}
              </div>
            ))}
          </section>
        </CardContent>
      </Card>
    </main>
  );
}
