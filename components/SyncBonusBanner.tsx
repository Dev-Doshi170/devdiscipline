import { Card, CardContent } from "@/components/ui/card";

export function SyncBonusBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <Card className="border-orange-500/30 bg-orange-500/10">
      <CardContent className="p-4 font-semibold text-orange-500">
        🔥 Sync Bonus Activated - +100 Couple XP
      </CardContent>
    </Card>
  );
}
