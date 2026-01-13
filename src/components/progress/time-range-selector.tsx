'use client';

import * as React from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { TimeRange } from '@/lib/utils/trend-data';

export interface TimeRangeSelectorProps {
  /** Currently selected time range */
  value: TimeRange;
  /** Callback when time range changes */
  onChange: (timeRange: TimeRange) => void;
}

/**
 * TimeRangeSelector Component
 *
 * Toggle group for selecting time range filter: Week, Month, or All Time.
 * Responsive design with compact sizing on mobile.
 *
 * @example
 * ```tsx
 * const [timeRange, setTimeRange] = useState<TimeRange>('month');
 *
 * <TimeRangeSelector
 *   value={timeRange}
 *   onChange={setTimeRange}
 * />
 * ```
 */
export const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
  value,
  onChange,
}) => {
  const handleValueChange = (newValue: string) => {
    // Only update if a value is selected (Radix returns empty string on deselect)
    if (newValue) {
      onChange(newValue as TimeRange);
    }
  };

  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={handleValueChange}
      aria-label="Select time range"
      className="justify-start"
    >
      <ToggleGroupItem
        value="week"
        aria-label="Show last 7 days"
        className="text-sm px-3 py-2"
      >
        Week
      </ToggleGroupItem>
      <ToggleGroupItem
        value="month"
        aria-label="Show last 30 days"
        className="text-sm px-3 py-2"
      >
        Month
      </ToggleGroupItem>
      <ToggleGroupItem
        value="all"
        aria-label="Show all time"
        className="text-sm px-3 py-2"
      >
        All Time
      </ToggleGroupItem>
    </ToggleGroup>
  );
};
