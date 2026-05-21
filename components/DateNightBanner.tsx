import { Card, CardContent } from "@/components/ui/card";

export function DateNightBanner({ suggestion }: { suggestion: string | null }) {
  if (!suggestion) return null;

  return (
    <Card className="border-violet-500/30 bg-violet-500/10">
      <CardContent className="p-4">
        <p className="font-semibold">Date Night Unlocked</p>
        <p className="mt-1 text-sm text-muted-foreground">{suggestion}</p>
      </CardContent>
    </Card>
  );
}
