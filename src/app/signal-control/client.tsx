"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Bot, ChevronRight, Loader2, Signal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  adjustSignalTimings,
  type AdjustSignalTimingsOutput,
} from "@/ai/flows/intelligent-signal-control";

const formSchema = z.object({
  trafficData: z
    .string()
    .min(10, "Please provide more detailed traffic data."),
  signalTimingConstraints: z
    .string()
    .min(10, "Please provide more detailed signal timing constraints."),
});

const defaultValues = {
  trafficData: `Intersection 5, North-South: 500 vehicles/hr, East-West: 300 vehicles/hr. Heavy pedestrian traffic on crosswalks. Current green time N-S is 45s, E-W is 25s.`,
  signalTimingConstraints: `Minimum green time: 15 seconds. Maximum cycle length: 120 seconds. Pedestrian crossing time must be at least 20 seconds.`,
};

export default function SignalControlClient() {
  const [result, setResult] = useState<AdjustSignalTimingsOutput | null>(null);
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
      const response = await adjustSignalTimings(values);
      setResult(response);
    } catch (error) {
      console.error("Error adjusting signal timings:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description:
          "Failed to get signal timing adjustments. Please try again.",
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
            <CardTitle>Intelligent Signal Control</CardTitle>
            <CardDescription>
              Use AI to optimize traffic signal timings based on real-time data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="trafficData"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Real-time Traffic Data</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Intersection A, North-South flow: 500 vph..."
                          className="h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Input current sensor or camera data.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="signalTimingConstraints"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Signal Timing Constraints</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Min green time: 10s, max cycle: 90s..."
                          className="h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Define the rules and limits for the AI.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Optimize Timings"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>AI-Powered Recommendations</CardTitle>
            <CardDescription>
              The AI will provide optimized timings and an explanation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex h-96 items-center justify-center gap-3 text-muted-foreground">
                <Loader2 className="animate-spin" />
                <p>AI is analyzing traffic patterns...</p>
              </div>
            )}
            {!isLoading && !result && (
              <div className="flex h-96 flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed bg-card text-center">
                <div className="rounded-full border bg-background p-3">
                  <Bot className="size-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">
                  Your results will appear here.
                </p>
              </div>
            )}
            {result && (
              <div className="space-y-6">
                <Card>
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                    <Signal className="size-8 text-primary" />
                    <div className="flex-1">
                      <CardTitle>Adjusted Signal Timings</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap font-mono text-sm">
                      {result.adjustedSignalTimings}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Explanation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="leading-relaxed">
                      {result.explanation}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline">
                      Implement Changes <ChevronRight className="ml-2" />
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
