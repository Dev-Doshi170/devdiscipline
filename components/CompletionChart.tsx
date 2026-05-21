"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUIMode } from "@/context/UIModeContext";
import type { CompletionPoint } from "@/lib/points";

export function CompletionChart({ data }: { data: CompletionPoint[] }) {
  const { isDev } = useUIMode();

  return (
    <Card>
      <CardHeader>
        <CardTitle className={isDev ? "mode-label text-sm text-orange-400" : undefined}>
          {isDev ? "COMPLETION_TRACE" : "Weekly bloom progress"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray={isDev ? "1 8" : "3 3"} opacity={isDev ? 0.12 : 0.2} />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "currentColor", fontSize: 12 }}
              />
              <YAxis
                domain={[0, 100]}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}%`}
                tick={{ fill: "currentColor", fontSize: 12 }}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, "Completion"]}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  color: "var(--card-foreground)",
                }}
              />
              <Line
                type="monotone"
                dataKey="completion"
                stroke={isDev ? "var(--accent)" : "var(--mauli-chart-lavender)"}
                strokeWidth={3}
                dot={{ r: 3, fill: isDev ? "var(--primary)" : "var(--mauli-chart-pink)" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
