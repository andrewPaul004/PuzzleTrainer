'use client';

/**
 * Achievements Gallery Client Component
 * Story 7.5: Achievements Gallery
 *
 * Displays all achievements (earned and locked) organized by category tabs,
 * with filters, progress tracking, and responsive layout.
 *
 * Features:
 * - Category tabs: Training, Streaks, Skills, Performance, Levels (AC-7.5.2)
 * - Filter by earned/locked status (AC-7.5.6)
 * - Total earned count display (AC-7.5.7)
 * - Progress bars for trackable achievements (AC-7.5.8)
 * - Responsive grid layout (AC-7.5.10)
 * - Achievement detail modal (AC-7.5.9)
 * - Empty states (AC-7.5.1, AC-7.5.4)
 *
 * @see docs/sprint-artifacts/7-5-achievements-gallery.md
 */

import { useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AchievementCard } from '@/components/gamification/achievement-card';
import { ACHIEVEMENT_DEFINITIONS } from '@/lib/constants/achievements';
import { getAchievementProgress } from '@/lib/gamification/achievement-progress';
import { db } from '@/lib/db';
import { useUserStore } from '@/lib/stores/user-store';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import type { AchievementCategory } from '@/types/gamification';

type FilterStatus = 'all' | 'earned' | 'locked';

export default function AchievementsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser } = useUserStore();
  const { currentStreak, currentLevel } = useGamificationStore();

  // URL state for category and filter
  const categoryParam = (searchParams.get('category') || 'training') as AchievementCategory;
  const filterParam = (searchParams.get('filter') || 'all') as FilterStatus;

  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory>(categoryParam);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>(filterParam);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);

  // Load earned achievements from Dexie (AC-7.5.3)
  const earnedAchievements = useLiveQuery(
    async () => {
      if (!currentUser?.id) return [];
      return await db.achievements.where({ userId: currentUser.id }).toArray();
    },
    [currentUser?.id],
    []
  );

  // Load user stats for progress calculation
  const userStats = useLiveQuery(
    async () => {
      if (!currentUser?.id) return null;

      // Get session count
      const sessionCount = await db.sessions.where({ userId: currentUser.id }).count();

      // Get skill levels (aggregate from progress table)
      const skillProgressRecords = await db.progress.where({ userId: currentUser.id }).toArray();
      const skillLevels = skillProgressRecords.reduce((acc: Record<string, number>, sp: any) => {
        acc[sp.skillId] = sp.level;
        return acc;
      }, {} as Record<string, number>);

      return {
        sessionCount,
        currentStreak,
        skillLevels,
        currentLevel,
      };
    },
    [currentUser?.id, currentStreak, currentLevel],
    null
  );

  // Combine achievement definitions with earned status and progress (AC-7.5.3, AC-7.5.4, AC-7.5.8)
  const achievementsWithStatus = useMemo(() => {
    if (!userStats) return [];

    return ACHIEVEMENT_DEFINITIONS.map((definition) => {
      const earned = earnedAchievements.some((e: any) => e.achievementId === definition.id);
      const earnedRecord = earnedAchievements.find((e: any) => e.achievementId === definition.id);

      // Calculate progress for locked achievements
      const progress = !earned ? getAchievementProgress(definition, userStats) : undefined;

      return {
        ...definition,
        earned,
        earnedAt: earnedRecord?.earnedAt ? new Date(earnedRecord.earnedAt) : undefined,
        progress: progress && progress.trackable ? progress : undefined,
      };
    });
  }, [earnedAchievements, userStats]);

  // Filter by category (AC-7.5.2)
  const achievementsByCategory = useMemo(() => {
    return achievementsWithStatus.filter((a) => a.category === selectedCategory);
  }, [achievementsWithStatus, selectedCategory]);

  // Filter by earned/locked status (AC-7.5.6)
  const filteredAchievements = useMemo(() => {
    if (filterStatus === 'earned') {
      return achievementsByCategory.filter((a) => a.earned);
    } else if (filterStatus === 'locked') {
      return achievementsByCategory.filter((a) => !a.earned);
    }
    return achievementsByCategory;
  }, [achievementsByCategory, filterStatus]);

  // Sort: earned first, then by rarity (AC-7.5.3)
  const sortedAchievements = useMemo(() => {
    const rarityOrder = { common: 1, rare: 2, epic: 3, legendary: 4 };
    return [...filteredAchievements].sort((a, b) => {
      // Earned first
      if (a.earned && !b.earned) return -1;
      if (!a.earned && b.earned) return 1;
      // Then by rarity
      return rarityOrder[a.rarity] - rarityOrder[b.rarity];
    });
  }, [filteredAchievements]);

  // Total earned count (AC-7.5.7)
  const earnedCount = achievementsWithStatus.filter((a) => a.earned).length;
  const totalCount = ACHIEVEMENT_DEFINITIONS.length;

  // Update URL when category or filter changes
  const handleCategoryChange = (category: AchievementCategory) => {
    setSelectedCategory(category);
    const params = new URLSearchParams(searchParams.toString());
    params.set('category', category);
    router.push(`/achievements?${params.toString()}`);
  };

  const handleFilterChange = (filter: FilterStatus) => {
    setFilterStatus(filter);
    const params = new URLSearchParams(searchParams.toString());
    params.set('filter', filter);
    router.push(`/achievements?${params.toString()}`);
  };

  // Empty states (AC-7.5.1)
  const renderEmptyState = () => {
    if (filterStatus === 'earned' && filteredAchievements.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No achievements in this category yet.</p>
          <p className="text-sm text-muted-foreground">Complete training sessions to unlock your first achievement!</p>
        </div>
      );
    }

    if (filterStatus === 'locked' && filteredAchievements.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Congratulations! You've earned all achievements in this category!</p>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header with total earned count (AC-7.5.7) */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2" data-testid="page-title">Achievements</h1>
        <p className="text-2xl font-semibold text-primary" data-testid="achievements-count">
          {earnedCount}/{totalCount} Achievements
        </p>
      </div>

      {/* Filter dropdown (AC-7.5.6) */}
      <div className="mb-6 flex justify-end">
        <Select value={filterStatus} onValueChange={handleFilterChange as (value: string) => void}>
          <SelectTrigger className="w-[180px]" data-testid="filter-select">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="earned">Earned</SelectItem>
            <SelectItem value="locked">Locked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Category tabs (AC-7.5.2) */}
      <Tabs value={selectedCategory} onValueChange={(value) => handleCategoryChange(value as AchievementCategory)}>
        <TabsList className="grid grid-cols-5 w-full mb-8 overflow-x-auto" data-testid="tabs-container">
          <TabsTrigger value="training" data-testid="tab-training">Training</TabsTrigger>
          <TabsTrigger value="streak" data-testid="tab-streaks">Streaks</TabsTrigger>
          <TabsTrigger value="skill" data-testid="tab-skills">Skills</TabsTrigger>
          <TabsTrigger value="performance" data-testid="tab-performance">Performance</TabsTrigger>
          <TabsTrigger value="level" data-testid="tab-levels">Levels</TabsTrigger>
        </TabsList>

        {/* Achievement grid (AC-7.5.10: Responsive layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6" data-testid="achievements-grid">
          {sortedAchievements.length > 0 ? (
            sortedAchievements.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                onClick={setSelectedAchievement}
              />
            ))
          ) : (
            renderEmptyState()
          )}
        </div>
      </Tabs>

      {/* Achievement detail modal placeholder (AC-7.5.9) */}
      {/* TODO: Implement AchievementDetailModal component */}
      {selectedAchievement && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedAchievement(null)}
          data-testid="achievement-modal-backdrop"
        >
          <div
            className="bg-card p-6 rounded-lg max-w-md"
            onClick={(e) => e.stopPropagation()}
            data-testid="achievement-modal"
          >
            <h2 className="text-2xl font-bold mb-4">{selectedAchievement.name}</h2>
            <p className="text-muted-foreground mb-4">{selectedAchievement.description}</p>
            <button
              onClick={() => setSelectedAchievement(null)}
              className="bg-primary text-primary-foreground px-4 py-2 rounded"
              data-testid="modal-close-button"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
