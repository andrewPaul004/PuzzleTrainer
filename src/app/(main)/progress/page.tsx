/**
 * Progress Page
 * Story 6.2: Skill Progress Cards - Full Skills Grid
 * Enhanced with tabs for Skills and History views
 */

import { Metadata } from 'next';
import { ProgressClient } from './client';

export const metadata: Metadata = {
  title: 'Progress | PuzzleTrainer',
  description: 'Track your training sessions and skill development',
};

export default function ProgressPage() {
  // User ID will be retrieved from store in client component
  // Authentication handled by middleware
  return <ProgressClient userId="guest-user" />;
}
