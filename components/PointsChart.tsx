"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUIMode } from "@/context/UIModeContext";
import type { ChartPoint } from "@/lib/points";

export function PointsChart({ data }: { data: ChartPoint[] }) {
  const { isDev } = useUIMode();

  return (
    <Card>
      <CardHeader>
        <CardTitle className={isDev ? "mode-label text-sm text-orange-400" : undefined}>
          {isDev ? "POINTS_STREAM" : "Daily tiny wins"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray={isDev ? "1 8" : "3 3"} opacity={isDev ? 0.12 : 0.2} />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "currentColor", fontSize: 12 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "currentColor", fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: "rgba(129, 140, 248, 0.12)" }}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  color: "var(--card-foreground)",
                }}
              />
              <Bar
                dataKey="total_points"
                fill={isDev ? "var(--accent)" : "var(--mauli-chart-pink)"}
                radius={isDev ? [0, 0, 0, 0] : [12, 12, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
