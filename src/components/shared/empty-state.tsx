/**
 * EmptyState Component
 * Story 8.7: Error Handling & Empty States
 *
 * Reusable empty state component for displaying friendly no-data messages.
 * Used throughout the app when there's no content to display.
 *
 * Implements:
 * - AC-8.7.4: Empty states show friendly message with CTA
 */

import Link from 'next/link';
import { Box } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export interface EmptyStateProps {
  /** Optional icon or illustration (default: Box icon) */
  icon?: React.ReactNode;
  /** Title text (required) */
  title: string;
  /** Optional description text */
  description?: string;
  /** Optional call-to-action button */
  action?: {
    /** Button label */
    label: string;
    /** Navigation href (Link) */
    href?: string;
    /** Click handler (Button) */
    onClick?: () => void;
  };
}

/**
 * Empty state component
 *
 * Displays centered empty state with:
 * - Icon (default: Box from lucide-react)
 * - Title (text-xl font-semibold)
 * - Description (text-muted-foreground)
 * - Optional CTA button (Link or Button with onClick)
 */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  const defaultIcon = <Box className="h-12 w-12" aria-hidden="true" />;

  return (
    <div className="flex w-full items-center justify-center p-6" data-testid="empty-state">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
          <div className="text-muted-foreground" data-testid="empty-state-icon">
            {icon || defaultIcon}
          </div>

          <div className="space-y-2">
            <h3
              className="text-xl font-semibold"
              data-testid="empty-state-title"
            >
              {title}
            </h3>

            {description && (
              <p
                className="text-muted-foreground"
                data-testid="empty-state-description"
              >
                {description}
              </p>
            )}
          </div>

          {action && (
            <div className="pt-4">
              {action.href ? (
                <Button
                  asChild
                  variant="default"
                  data-testid="empty-state-cta"
                >
                  <Link href={action.href}>{action.label}</Link>
                </Button>
              ) : (
                <Button
                  onClick={action.onClick}
                  variant="default"
                  data-testid="empty-state-cta"
                >
                  {action.label}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
