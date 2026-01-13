/**
 * Session History Filters Component
 *
 * Provides filter controls for session history: module dropdown, skill dropdown,
 * date range pickers with presets, and clear filters button.
 *
 * @module session-history-filters
 */

'use client';

import React, { useState } from 'react';
import type { SessionHistoryFilters } from '@/lib/utils/session-history';
import { getDateRangePresets } from '@/lib/utils/session-history';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, X } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

/**
 * Props for SessionHistoryFilters component
 */
export interface SessionHistoryFiltersProps {
  /** Current filter state */
  filters: SessionHistoryFilters;
  /** Callback when filters change */
  onFiltersChange: (filters: SessionHistoryFilters) => void;
  /** Available modules for filtering */
  modules: Array<{ id: string; name: string }>;
  /** Available skills for filtering (optional secondary filter) */
  skills?: Array<{ id: string; name: string }>;
}

/**
 * Session History Filters Component
 *
 * Provides UI controls for filtering session history by module, skill, and date range.
 * Includes preset date ranges (Last 7/30/90 days) and clear filters functionality.
 *
 * @example
 * ```tsx
 * <SessionHistoryFilters
 *   filters={filters}
 *   onFiltersChange={(newFilters) => setFilters(newFilters)}
 *   modules={[
 *     { id: 'pattern-recognition', name: 'Pattern Recognition' },
 *     { id: 'color-discrimination', name: 'Color Discrimination' },
 *   ]}
 * />
 * ```
 */
export function SessionHistoryFilters({
  filters,
  onFiltersChange,
  modules,
  skills = [],
}: SessionHistoryFiltersProps) {
  const datePresets = getDateRangePresets();

  const hasActiveFilters =
    Boolean(filters.moduleId) ||
    Boolean(filters.skillId) ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate);

  const handleModuleChange = (value: string) => {
    if (value === 'all') {
      onFiltersChange({ ...filters, moduleId: undefined });
    } else {
      onFiltersChange({ ...filters, moduleId: value });
    }
  };

  const handleSkillChange = (value: string) => {
    if (value === 'all') {
      onFiltersChange({ ...filters, skillId: undefined });
    } else {
      onFiltersChange({ ...filters, skillId: value });
    }
  };

  const handleStartDateChange = (date: Date | undefined) => {
    onFiltersChange({ ...filters, startDate: date });
  };

  const handleEndDateChange = (date: Date | undefined) => {
    onFiltersChange({ ...filters, endDate: date });
  };

  const handlePresetClick = (preset: { label: string; startDate: Date; endDate: Date }) => {
    onFiltersChange({
      ...filters,
      startDate: preset.startDate,
      endDate: preset.endDate,
    });
  };

  const handleClearFilters = () => {
    onFiltersChange({});
  };

  return (
    <div
      className="space-y-4"
      aria-label="Filter sessions by module and date"
      data-testid="session-history-filters"
    >
      {/* Filter controls row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-4">
        {/* Module filter */}
        <div className="flex-1 min-w-[200px]">
          <label htmlFor="module-filter" className="sr-only">
            Filter by module
          </label>
          <Select value={filters.moduleId || 'all'} onValueChange={handleModuleChange}>
            <SelectTrigger id="module-filter" aria-label="Select module to filter">
              <SelectValue placeholder="All Modules" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Modules</SelectItem>
              {modules.map((module) => (
                <SelectItem key={module.id} value={module.id}>
                  {module.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Skill filter (optional) */}
        {skills.length > 0 && (
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="skill-filter" className="sr-only">
              Filter by skill
            </label>
            <Select value={filters.skillId || 'all'} onValueChange={handleSkillChange}>
              <SelectTrigger id="skill-filter" aria-label="Select skill to filter">
                <SelectValue placeholder="All Skills" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Skills</SelectItem>
                {skills.map((skill) => (
                  <SelectItem key={skill.id} value={skill.id}>
                    {skill.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Date range pickers */}
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-2">
          {/* Start date */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'justify-start text-left font-normal',
                  !filters.startDate && 'text-muted-foreground'
                )}
                aria-label="Select start date"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.startDate ? format(filters.startDate, 'MMM d, yyyy') : 'From'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={filters.startDate}
                onSelect={handleStartDateChange}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <span className="text-sm text-muted-foreground self-center">to</span>

          {/* End date */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'justify-start text-left font-normal',
                  !filters.endDate && 'text-muted-foreground'
                )}
                aria-label="Select end date"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.endDate ? format(filters.endDate, 'MMM d, yyyy') : 'To'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={filters.endDate}
                onSelect={handleEndDateChange}
                disabled={(date) => {
                  // Disable dates before startDate
                  if (filters.startDate && date < filters.startDate) {
                    return true;
                  }
                  return false;
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Clear filters button (only visible when filters active) */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            onClick={handleClearFilters}
            className="self-start md:self-center"
            aria-label="Clear all filters"
            data-testid="clear-filters-button"
          >
            <X className="mr-2 h-4 w-4" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Date range presets */}
      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-muted-foreground self-center mr-2">Quick filters:</span>
        {datePresets.map((preset) => (
          <Button
            key={preset.label}
            variant="outline"
            size="sm"
            onClick={() => handlePresetClick(preset)}
            aria-label={`Filter to ${preset.label}`}
            data-testid={`preset-${preset.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
