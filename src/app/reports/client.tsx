"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

const reportData = [
  {
    id: "REP-001",
    title: "Major Congestion on I-5 North",
    date: "2024-07-29",
    status: "Resolved",
    summary: "A multi-car pileup caused a 2-hour delay. Cleared at 10:45 AM.",
  },
  {
    id: "REP-002",
    title: "Signal Malfunction at Pine & 3rd",
    date: "2024-07-29",
    status: "Active",
    summary: "Traffic signals are flashing red. A maintenance crew has been dispatched.",
  },
  {
    id: "REP-003",
    title: "Downtown Event Traffic",
    date: "2024-07-28",
    status: "Resolved",
    summary: "Increased congestion due to the city marathon. Routes were successfully diverted.",
  },
  {
    id: "REP-004",
    title: "Flooding on Waterfront Drive",
    date: "2024-07-27",
    status: "Resolved",
    summary: "Road closed for 4 hours due to heavy rainfall and flooding. Reopened yesterday evening.",
  },
];

const chartData = [
  { type: "Accident", count: 42, fill: "var(--color-accidents)" },
  { type: "Congestion", count: 78, fill: "var(--color-congestion)" },
  { type: "Road Work", count: 12, fill: "var(--color-roadwork)" },
  { type: "Signal Issue", count: 25, fill: "var(--color-signal)" },
  { type: "Event", count: 8, fill: "var(--color-event)" },
];

const chartConfig = {
  count: {
    label: "Incidents",
  },
  accidents: {
    label: "Accidents",
    color: "hsl(var(--chart-5))",
  },
  congestion: {
    label: "Congestion",
    color: "hsl(var(--chart-2))",
  },
  roadwork: {
    label: "Road Work",
    color: "hsl(var(--chart-3))",
  },
  signal: {
    label: "Signal Issue",
    color: "hsl(var(--chart-4))",
  },
  event: {
    label: "Event",
    color: "hsl(var(--chart-1))",
  },
};

export default function ReportsClient() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <div className="lg:col-span-3">
        <Card>
          <CardHeader>
            <CardTitle>Recent Incident Reports</CardTitle>
            <CardDescription>
              A summary of recent traffic incidents and their status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.id}</TableCell>
                      <TableCell>
                        <div className="font-medium">{report.title}</div>
                        <div className="text-sm text-muted-foreground">{report.summary}</div>
                      </TableCell>
                      <TableCell>{report.date}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            report.status === "Active"
                              ? "destructive"
                              : "secondary"
                          }
                        >
                          {report.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Incident Analysis</CardTitle>
            <CardDescription>
              Breakdown of incident types over the last 30 days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-96 w-full">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid horizontal={false} />
                    <YAxis
                    dataKey="type"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    />
                    <XAxis dataKey="count" type="number" hide />
                    <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar dataKey="count" radius={5} />
                </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
