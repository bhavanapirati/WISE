"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Activity,
  AlertTriangle,
  CarFront,
  Eye,
  EyeOff,
  Signal,
  Thermometer,
  Wind,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const initialTrafficPoints = [
  { id: 1, top: "20%", left: "30%", congestion: "low" },
  { id: 2, top: "25%", left: "55%", congestion: "medium" },
  { id: 3, top: "40%", left: "40%", congestion: "high" },
  { id: 4, top: "60%", left: "60%", congestion: "low" },
  { id: 5, top: "75%", left: "25%", congestion: "medium" },
  { id: 6, top: "50%", left: "70%", congestion: "low" },
];

const signalPoints = [
  { id: 1, top: "22%", left: "42%" },
  { id: 2, top: "45%", left: "50%" },
  { id: 3, top: "68%", left: "45%" },
];

const congestionColors = {
  low: "bg-green-500",
  medium: "bg-yellow-500",
  high: "bg-orange-500",
};

const congestionBorder = {
  low: "border-green-600",
  medium: "border-yellow-600",
  high: "border-orange-600",
};

export default function DashboardClient() {
  const [trafficPoints, setTrafficPoints] = useState(initialTrafficPoints);
  const [zoom, setZoom] = useState(1);
  const [showCongestion, setShowCongestion] = useState(true);
  const [showSignals, setShowSignals] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setTrafficPoints((points) =>
        points.map((p) => {
          const rand = Math.random();
          let newCongestion = p.congestion;
          if (rand < 0.1) newCongestion = "low";
          else if (rand < 0.2) newCongestion = "medium";
          else if (rand < 0.3) newCongestion = "high";
          return { ...p, congestion: newCongestion };
        })
      );
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.1, 1.5));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.1, 0.7));

  const activeIncidents = trafficPoints.filter(p => p.congestion === 'high').length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">Optimal</div>
            <p className="text-xs text-muted-foreground">
              All systems running smoothly.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Incidents
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeIncidents}</div>
            <p className="text-xs text-muted-foreground">
              High congestion alerts
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg. Congestion
            </CardTitle>
            <CarFront className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Medium</div>
            <p className="text-xs text-muted-foreground">
              Based on city-wide sensors
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Environment</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24°C</div>
            <div className="flex items-center gap-2">
                <Wind className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                12 km/h, Clear skies
                </span>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="relative">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Real-Time Traffic Map</CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Switch id="congestion-switch" checked={showCongestion} onCheckedChange={setShowCongestion}/>
              <Label htmlFor="congestion-switch" className="flex items-center gap-2">
                {showCongestion ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                Congestion
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="signals-switch" checked={showSignals} onCheckedChange={setShowSignals} />
              <Label htmlFor="signals-switch" className="flex items-center gap-2">
                {showSignals ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                Signals
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={handleZoomOut}><ZoomOut className="h-4 w-4"/></Button>
              <Button variant="outline" size="icon" onClick={handleZoomIn}><ZoomIn className="h-4 w-4"/></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative h-[60vh] w-full overflow-hidden rounded-lg border bg-card">
            <Image
              src="https://picsum.photos/1600/1000"
              alt="City map"
              fill
              className="object-cover opacity-30 dark:opacity-20"
              style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s ease-in-out' }}
              data-ai-hint="city map"
              priority
            />
            {trafficPoints.map((point) => (
              <div
                key={point.id}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 transform transition-all duration-1000",
                  showCongestion ? "opacity-100" : "opacity-0"
                )}
                style={{ top: point.top, left: point.left, transform: `scale(${zoom})` }}
              >
                  <div className="group relative">
                    <div className={cn(
                        "size-4 rounded-full border-2 animate-pulse",
                        congestionColors[point.congestion as keyof typeof congestionColors],
                        congestionBorder[point.congestion as keyof typeof congestionBorder]
                    )} />
                    <div className="absolute bottom-full mb-2 hidden w-max rounded-md bg-popover px-2 py-1 text-xs text-popover-foreground shadow-lg group-hover:block capitalize">
                        Congestion: {point.congestion}
                    </div>
                  </div>
              </div>
            ))}
             {signalPoints.map((point) => (
              <div
                key={point.id}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 transform transition-all duration-300",
                  showSignals ? "opacity-100" : "opacity-0"
                )}
                style={{ top: point.top, left: point.left, transform: `scale(${zoom})` }}
              >
                <div className="group relative">
                    <Signal className="h-5 w-5 text-primary" />
                    <div className="absolute bottom-full mb-2 hidden w-max rounded-md bg-popover px-2 py-1 text-xs text-popover-foreground shadow-lg group-hover:block">
                        Signal #{point.id}
                    </div>
                </div>
              </div>
            ))}
          </div>
           <div className="absolute bottom-6 right-6 flex items-center gap-4 rounded-lg border bg-background/80 p-2 backdrop-blur-sm">
                <span className="text-xs font-semibold">Congestion Level:</span>
                <div className="flex items-center gap-2">
                    <div className="size-3 rounded-full bg-green-500"></div>
                    <span className="text-xs">Low</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="size-3 rounded-full bg-yellow-500"></div>
                    <span className="text-xs">Medium</span>
                </div>
                 <div className="flex items-center gap-2">
                    <div className="size-3 rounded-full bg-orange-500"></div>
                    <span className="text-xs">High</span>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
