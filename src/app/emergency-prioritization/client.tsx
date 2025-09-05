"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, Bot, Loader2, Route, Signal, TrafficCone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  prioritizeEmergencyVehicle,
  type PrioritizeEmergencyVehicleOutput,
} from "@/ai/flows/emergency-vehicle-prioritization";

const formSchema = z.object({
  currentTrafficConditions: z.string().min(10, "Please provide more details."),
  emergencyVehicleLocation: z.string().min(3, "Please provide a location."),
  destination: z.string().min(3, "Please provide a destination."),
  affectedIntersections: z.string().min(3, "Please list affected intersections."),
});

const defaultValues = {
  currentTrafficConditions: "Moderate traffic on Main St, heavy congestion near City Hall. A public event is ongoing at Central Park.",
  emergencyVehicleLocation: "Corner of 1st Ave and Main St",
  destination: "City General Hospital, 123 Health Rd",
  affectedIntersections: "Main St/2nd Ave, Main St/Park Ave, Park Ave/Health Rd",
};

export default function EmergencyPrioritizationClient() {
  const [result, setResult] = useState<PrioritizeEmergencyVehicleOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await prioritizeEmergencyVehicle(values);
      setResult(response);
    } catch (error) {
      console.error("Error prioritizing vehicle:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Failed to get prioritization plan. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Emergency Vehicle Prioritization</CardTitle>
            <CardDescription>
              Clear a path for emergency vehicles using AI-optimized signal adjustments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="emergencyVehicleLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle Location</FormLabel>
                      <FormControl><Input placeholder="e.g., Corner of 1st and Main" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destination</FormLabel>
                      <FormControl><Input placeholder="e.g., City General Hospital" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currentTrafficConditions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Traffic Conditions</FormLabel>
                      <FormControl><Textarea placeholder="e.g., Heavy traffic on Main St..." className="h-24" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="affectedIntersections"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Affected Intersections</FormLabel>
                      <FormControl><Textarea placeholder="e.g., Main/2nd, Main/3rd" className="h-24" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? <Loader2 className="animate-spin" /> : "Generate Priority Plan"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>AI-Generated Priority Plan</CardTitle>
            <CardDescription>
              Recommended actions to ensure a clear path for the emergency vehicle.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex h-96 items-center justify-center gap-3 text-muted-foreground">
                <Loader2 className="animate-spin" />
                <p>Calculating optimal route and signal changes...</p>
              </div>
            )}
            {!isLoading && !result && (
              <div className="flex h-96 flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed bg-card text-center">
                 <div className="rounded-full border bg-background p-3">
                  <Bot className="size-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">Priority plan will be displayed here.</p>
              </div>
            )}
            {result && (
              <div className="space-y-6">
                <Card className="bg-accent/20 border-accent">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <AlertTriangle className="size-8 text-accent-foreground" />
                    <div>
                      <CardTitle>Predicted Impact</CardTitle>
                      <CardDescription className="text-accent-foreground/80">
                        Estimated effect on general traffic.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="font-semibold">{result.predictedImpact}</p>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <Signal className="size-8 text-primary" />
                      <CardTitle>Signal Adjustments</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="whitespace-pre-wrap text-sm">{result.suggestedSignalAdjustments}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <Route className="size-8 text-primary" />
                      <CardTitle>Alternative Routes</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <p className="whitespace-pre-wrap text-sm">{result.alternativeRoutes}</p>
                    </CardContent>
                  </Card>
                </div>
                <Button className="w-full" variant="destructive">
                  <TrafficCone className="mr-2"/> Execute Emergency Protocol
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
