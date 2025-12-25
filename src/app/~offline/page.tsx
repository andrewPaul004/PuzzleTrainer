import Link from 'next/link';
import { WifiOff, Home, Dumbbell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="max-w-md w-full p-8 space-y-6 text-center">
        {/* Offline Icon */}
        <div className="flex justify-center">
          <div className="rounded-full bg-warning/15 p-6">
            <WifiOff className="h-16 w-16 text-warning" />
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">You're Offline</h1>
          <p className="text-muted-foreground">
            It looks like you've lost your internet connection. Some content may not be available right now.
          </p>
        </div>

        {/* Explanation */}
        <div className="space-y-3 text-sm text-left border-t pt-4">
          <div className="space-y-1">
            <h3 className="font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success"></span>
              What still works:
            </h3>
            <ul className="ml-4 space-y-1 text-muted-foreground">
              <li>• Previously loaded pages and content</li>
              <li>• Training sessions with cached exercises</li>
              <li>• Viewing your saved progress</li>
            </ul>
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-error"></span>
              What needs connection:
            </h3>
            <ul className="ml-4 space-y-1 text-muted-foreground">
              <li>• New content and updates</li>
              <li>• Syncing progress to the cloud</li>
              <li>• Loading uncached pages</li>
            </ul>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="space-y-3 pt-4 border-t">
          <p className="text-sm font-medium">Try visiting cached pages:</p>
          <div className="flex flex-col gap-2">
            <Button asChild variant="default" className="w-full">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Home
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/train">
                <Dumbbell className="mr-2 h-4 w-4" />
                Training
              </Link>
            </Button>
          </div>
        </div>

        {/* Help Text */}
        <p className="text-xs text-muted-foreground pt-4">
          Your connection will be restored automatically when back online.
          Any progress made offline will sync once reconnected.
        </p>
      </Card>
    </div>
  );
}
