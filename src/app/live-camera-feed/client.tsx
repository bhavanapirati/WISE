"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Video, Camera, CameraOff, Power, RefreshCw, ZoomIn, ZoomOut } from "lucide-react";

export default function LiveCameraFeedClient() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Access Denied",
          description: "Please enable camera permissions in your browser settings to use this feature.",
        });
      }
    };

    getCameraPermission();
    
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Live Camera Feed</CardTitle>
            <CardDescription>Real-time video stream from a selected traffic camera.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-card">
              <video ref={videoRef} className="h-full w-full" autoPlay muted playsInline />
              {hasCameraPermission === false && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center">
                    <CameraOff className="size-16 text-muted-foreground" />
                    <p className="mt-4 text-lg font-semibold">Camera Not Available</p>
                    <p className="text-sm text-muted-foreground">
                        Please grant camera permissions to view the live feed.
                    </p>
                </div>
              )}
               {hasCameraPermission === null && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 text-center">
                    <Camera className="size-16 text-muted-foreground animate-pulse" />
                    <p className="mt-4 text-lg font-semibold">Accessing Camera...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
       <div className="lg:col-span-1">
        <Card>
            <CardHeader>
                <CardTitle>Camera Controls</CardTitle>
                <CardDescription>Manage camera settings and status.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                         <div className={ `size-3 rounded-full ${hasCameraPermission ? 'bg-green-500 animate-pulse' : 'bg-destructive'}`}/>
                        <div>
                            <p className="font-semibold">Camera Status</p>
                            <p className="text-sm text-muted-foreground">
                                {hasCameraPermission ? "Active" : hasCameraPermission === false ? "Denied" : "Pending"}
                            </p>
                        </div>
                    </div>
                    <Button variant="outline" size="icon" disabled={!hasCameraPermission}>
                        <Power className="size-4" />
                    </Button>
                </div>
                 {hasCameraPermission === false && (
                    <Alert variant="destructive">
                    <Video className="h-4 w-4" />
                    <AlertTitle>Action Required</AlertTitle>
                    <AlertDescription>
                        Enable camera permissions in your browser to proceed.
                        <Button variant="secondary" size="sm" className="mt-2 w-full" onClick={() => window.location.reload()}>
                            <RefreshCw className="mr-2 size-4" />
                            Retry
                        </Button>
                    </AlertDescription>
                    </Alert>
                )}
                <div className="space-y-4">
                    <p className="font-medium text-sm">Zoom Control</p>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="flex-1" disabled={!hasCameraPermission}><ZoomOut/> Zoom Out</Button>
                        <Button variant="outline" className="flex-1" disabled={!hasCameraPermission}><ZoomIn/> Zoom In</Button>
                    </div>
                </div>
                 <div className="space-y-4">
                    <p className="font-medium text-sm">Camera Selection</p>
                    <Button variant="outline" className="w-full" disabled>
                        Switch Camera (Not available)
                    </Button>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
