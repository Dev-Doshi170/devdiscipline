import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ConnectPartnerPrompt({
  message = "Connect with your partner to unlock this feature.",
}: {
  message?: string;
}) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <div className="text-4xl">❤️</div>
        <div>
          <h2 className="text-xl font-semibold">Connect with your partner</h2>
          <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        </div>
        <Button asChild>
          <Link href="/couple/connect">Connect partner</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
