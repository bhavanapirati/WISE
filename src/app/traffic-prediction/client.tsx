"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Bot, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import {
  predictFutureTrafficPatterns,
  type PredictFutureTrafficPatternsOutput,
} from "@/ai/flows/predict-future-traffic-patterns";

const formSchema = z.object({
  historicalData: z.string().min(10, "Please provide more historical data."),
  currentConditions: z.string().min(10, "Please provide current conditions."),
});

const defaultValues = {
  historicalData: `Monday 8:00 AM, Main St: 1200 vph, heavy.
Monday 9:00 AM, Main St: 1500 vph, heavy.
Tuesday 8:00 AM, Main St: 1100 vph, moderate.
Event Day (Last Year) 8:00 AM, Main St: 2000 vph, gridlock.`,
  currentConditions: `It is currently Monday 7:00 AM. Weather is clear. A major concert is scheduled for 10:00 AM at the Downtown Arena, near Main St.`,
};

type Probability = "all" | "low" | "medium" | "high";

const probabilityBadgeVariant = {
  low: "default",
  medium: "secondary",
  high: "destructive",
} as const;

export default function TrafficPredictionClient() {
  const [result, setResult] = useState<PredictFutureTrafficPatternsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [probabilityFilter, setProbabilityFilter] = useState<Probability>("all");
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const filteredResults = useMemo(() => {
    if (!result) return [];
    if (probabilityFilter === "all") return result;
    return result.filter((r) => r.probability === probabilityFilter);
  }, [result, probabilityFilter]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await predictFutureTrafficPatterns(values);
      setResult(response);
    } catch (error) {
      console.error("Error predicting traffic:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Failed to get traffic predictions. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Traffic Pattern Prediction</CardTitle>
          <CardDescription>
            Forecast future traffic patterns using historical data and current conditions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="historicalData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Historical Traffic Data</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Monday 8am, Main St: 1200 vph..." className="h-40" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentConditions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current & Upcoming Conditions</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Weather, events, road closures..." className="h-40" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="md:col-span-2">
                <Button type="submit" disabled={isLoading} className="w-full md:w-auto">
                  {isLoading ? <Loader2 className="animate-spin" /> : "Predict Traffic"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Prediction Results</CardTitle>
          <CardDescription>AI-generated traffic volume forecasts.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-end mb-4">
            <RadioGroup
              defaultValue="all"
              onValueChange={(value: Probability) => setProbabilityFilter(value)}
              className="flex items-center space-x-4"
            >
              <Label>Filter by probability:</Label>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="r-all" />
                <Label htmlFor="r-all">All</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="low" id="r-low" />
                <Label htmlFor="r-low">Low</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="r-medium" />
                <Label htmlFor="r-medium">Medium</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="high" id="r-high" />
                <Label htmlFor="r-high">High</Label>
              </div>
            </RadioGroup>
          </div>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Est. Volume (vph)</TableHead>
                  <TableHead>Congestion Probability</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center">
                       <div className="flex items-center justify-center gap-3 text-muted-foreground">
                        <Loader2 className="animate-spin" />
                        <p>AI is running simulations...</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && !result && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center">
                      <div className="flex flex-col items-center justify-center gap-4 text-muted-foreground">
                        <Bot className="size-8"/>
                        <p>Predictions will appear here.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {filteredResults.length > 0 ? (
                  filteredResults.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{item.time}</TableCell>
                      <TableCell>{item.location}</TableCell>
                      <TableCell>{item.volumeEstimate}</TableCell>
                      <TableCell>
                        <Badge variant={probabilityBadgeVariant[item.probability]} className="capitalize">
                          {item.probability}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  !isLoading && result && (
                    <TableRow>
                      <TableCell colSpan={4} className="h-48 text-center text-muted-foreground">
                        No results match the current filter.
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
