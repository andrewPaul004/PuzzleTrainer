'use client';

import * as React from 'react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TrendingUp } from 'lucide-react';
import * as Icons from 'lucide-react';
import { SKILLS } from '@/lib/constants/skills';
import type { Skill } from '@/lib/constants/skills';

export interface SkillSelectorProps {
  /** Currently selected skill ID (null = Overall XP) */
  selectedSkillId: string | null;
  /** Callback when skill selection changes */
  onChange: (skillId: string | null) => void;
  /** Optional filtered list of skills to display */
  skills?: Skill[];
}

/**
 * SkillSelector Component
 *
 * Dropdown for selecting between Overall XP view and individual skill progress.
 * Displays skill icons and names in the dropdown.
 *
 * @example
 * ```tsx
 * const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
 *
 * <SkillSelector
 *   selectedSkillId={selectedSkillId}
 *   onChange={setSelectedSkillId}
 * />
 * ```
 */
export const SkillSelector: React.FC<SkillSelectorProps> = ({
  selectedSkillId,
  onChange,
  skills = SKILLS,
}) => {
  const handleValueChange = (value: string) => {
    // Convert "overall" to null, otherwise use the skill ID
    onChange(value === 'overall' ? null : value);
  };

  // Get current value for Select component (null becomes "overall")
  const selectValue = selectedSkillId || 'overall';

  return (
    <Select
      value={selectValue}
      onValueChange={handleValueChange}
    >
      <SelectTrigger
        aria-label="Select skill to view progress"
        className="w-full"
      >
        <SelectValue placeholder="Select skill" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {/* Overall XP Option */}
          <SelectItem value="overall">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span>Overall XP</span>
            </div>
          </SelectItem>

          <SelectSeparator />

          {/* Individual Skills */}
          {skills.map((skill) => {
            // Get icon component from lucide-react
            const IconComponent =
              (Icons as any)[skill.iconName] || Icons.CircleHelp;

            return (
              <SelectItem key={skill.id} value={skill.id}>
                <div className="flex items-center gap-2">
                  <IconComponent className="h-4 w-4" />
                  <span>{skill.name}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
