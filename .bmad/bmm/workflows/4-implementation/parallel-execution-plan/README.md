# Parallel Execution Plan Workflow

## Overview

The **Parallel Execution Plan** workflow generates a comprehensive roadmap for executing an epic that maximizes developer efficiency through intelligent story sequencing and parallelization. This workflow analyzes story dependencies and creates a step-by-step execution plan that can save 30-40% of development time compared to traditional sequential workflows.

## When to Use

Use this workflow when:
- ✅ Starting a new epic with multiple stories (3+ stories)
- ✅ Epic technical specification exists (`tech-spec-epic-{N}.md`)
- ✅ You want to optimize development time through parallelization
- ✅ You're a solo developer or team lead planning sprint execution

**Do NOT use when:**
- ❌ Epic has < 3 stories (parallelization benefits minimal)
- ❌ Epic technical specification doesn't exist yet (run `/bmad:bmm:workflows:epic-tech-context` first)
- ❌ You're in the middle of an epic (plan should be created before starting)

## How to Use

### Option 1: Via Slash Command (Recommended)

```bash
/bmad:bmm:workflows:parallel-execution-plan
```

The workflow will:
1. Ask which epic number to plan
2. Load the epic technical specification
3. Analyze story dependencies
4. Generate the parallel execution plan
5. Save to `{output_folder}/epic-{N}-parallel-execution-plan.md`

### Option 2: Via BMad Master Agent

```bash
/bmad:core:agents:bmad-master
```

Then select:
```
4. Generate Parallel Execution Plan for Epic (*parallel-plan)
```

### Option 3: Copy this Project's Setup to Other Projects

**To use in your TradingBot project (or any other BMAD project):**

1. **Copy the workflow folder:**
   ```bash
   # From ColorGarbApp project root
   cp -r bmad/bmm/workflows/4-implementation/parallel-execution-plan \
         /path/to/TradingBot/bmad/bmm/workflows/4-implementation/
   ```

2. **Update the workflow manifest:**
   ```bash
   # Edit TradingBot/bmad/_cfg/workflow-manifest.csv
   # Add this line:
   "parallel-execution-plan","Generate a parallel execution roadmap for an epic, optimizing story sequencing and identifying parallelization opportunities to save 30-40% development time","bmm","bmad/bmm/workflows/4-implementation/parallel-execution-plan/workflow.yaml","true"
   ```

3. **Update BMad Master menu (optional but recommended):**
   ```bash
   # Edit TradingBot/bmad/core/agents/bmad-master.md
   # Add this menu item:
   <item cmd="*parallel-plan" workflow="{project-root}/bmad/bmm/workflows/4-implementation/parallel-execution-plan/workflow.yaml">Generate Parallel Execution Plan for Epic</item>
   ```

4. **Test it:**
   ```bash
   cd /path/to/TradingBot
   # Then in Claude Code:
   /bmad:bmm:workflows:parallel-execution-plan
   ```

## What You Get

The workflow generates a markdown file with:

### 1. **Current State**
- Epic technical specification status
- All stories with current status (backlog, drafted, in-progress, done)
- Starting point clearly marked

### 2. **BMAD Workflows Available**
- Recommended workflows for solo developers
- Optional workflows for productivity
- Workflows to skip (not applicable for solo dev or already completed)

### 3. **Dependency Analysis**
- Stories that can start immediately
- Sequential dependencies (Story B needs Story A)
- Parallel opportunities (Stories X & Y can run concurrently)

### 4. **Step-by-Step Execution Plan**
Each step includes:
- Phase name and number
- Parallelization level (1-3 instances for solo dev)
- Specific BMAD workflow commands to run
- Duration estimates
- Notes on dependencies, blockers, key decisions

### 5. **Time Savings Calculation**
- Sequential approach total time
- Parallel approach total time
- Estimated time savings (hours and percentage)

### 6. **Maximum Parallelization Points**
- Top 5-7 steps where parallelization saves most time
- Instance counts and key activities

### 7. **Progress Tracking**
- Checklist of all stories
- Current step tracker
- Date tracking for accountability

### 8. **Tips for Success**
- Best practices for parallel execution
- Terminal window management
- Dependency awareness
- Progress tracking recommendations

## Example Output Structure

```markdown
# Epic 4: Parallel Execution Roadmap

## Current State
- [x] Epic 4 Technical Specification Complete
- [ ] Story 4.1: Message Data Model and API - backlog (📍 START HERE)
...

## BMAD Workflows Available
### Solo Developer Recommended:
1. /bmad:bmm:workflows:story-context
2. /bmad:bmm:workflows:dev-story
...

## Dependency Quick Reference
**Can Start Immediately:**
- ✅ Story 4.1 (no dependencies) ← START HERE

**Sequential Dependencies:**
- ⏳ Story 4.2 ← Needs 4.1 (API endpoints)
...

## Step 1: Story 4.1 - Context & ATDD
**Run Sequentially (1 instance):**
- [ ] Instance 1: /bmad:bmm:workflows:story-context for Story 4.1
- [ ] Instance 1: /bmad:bmm:agents:tea then *atdd for Story 4.1

**Duration:** ~45-60 min
**Notes:** Foundation story - must complete before others

...

## Estimated Time Savings
| Approach | Total Time | Notes |
|----------|------------|-------|
| Sequential | ~50 hours | Traditional |
| Parallel | ~30 hours | Smart parallelization |
| **Savings** | **~20 hours** | **40% faster** |
```

## Dependencies

**Required:**
- Epic technical specification must exist: `tech-spec-epic-{N}.md`
- BMAD workflow manifest: `bmad/_cfg/workflow-manifest.csv`
- Sprint status file: `sprint-status.yaml` or `bmm-workflow-status.yaml`

**Optional but helpful:**
- Previous parallel execution plans (for pattern reference)
- Architecture documentation (for dependency understanding)

## Configuration

The workflow uses your project's BMAD configuration:

```yaml
# bmad/core/config.yaml
user_name: Andrew
communication_language: English
output_folder: '{project-root}/docs'
sprint_artifacts: '{project-root}/docs/sprint-artifacts'
```

## Customization

### For Teams (Not Solo Developer)

If you're using this with a team, the workflow will automatically:
- Increase max instances (4-6 for teams vs 2-3 for solo)
- Recommend assigning stories to different developers
- Include `/bmad:core:workflows:party-mode` for multi-agent collaboration
- Suggest more aggressive parallelization opportunities

The workflow detects team size from:
1. User prompt when asked "Are you solo or on a team?"
2. Project configuration if specified

### For Different Epic Sizes

**Small Epics (2-4 stories):**
- Limited parallelization opportunities
- Plan will note this and recommend sequential execution
- Still provides optimized workflow sequencing

**Medium Epics (5-10 stories):**
- Optimal for parallelization
- Multiple parallel waves possible
- Significant time savings (30-40%)

**Large Epics (10+ stories):**
- Maximum parallelization opportunities
- May recommend splitting into multiple sprints
- Can achieve 40-50% time savings

## Tips for Using the Generated Plan

### 1. **Use Separate Terminal Windows**
- Open 2-3 terminal windows/tabs
- Name them: "Instance 1", "Instance 2", "Instance 3"
- Run different workflows in each instance

### 2. **Track Your Progress**
- Check off items in the markdown file as you complete them
- Update "Current Step" section with date and instance count
- Use this as your daily progress tracker

### 3. **Don't Skip Dependencies**
- Red flags (⏳) indicate sequential dependencies
- Green flags (✅) indicate can start immediately
- Orange flags (🔀) indicate parallel opportunities

### 4. **Update Sprint Status**
- After each `/bmad:bmm:workflows:story-done`, update `sprint-status.yaml`
- This keeps the plan in sync with actual progress

### 5. **Use workflow-status Anytime**
- If you forget where you are: `/bmad:bmm:workflows:workflow-status`
- It will tell you "what should I do now?"

## Common Questions

**Q: Can I modify the generated plan?**
A: Yes! The plan is a starting point. Adjust based on your actual progress, blockers, or changing priorities.

**Q: What if I discover new dependencies mid-epic?**
A: Run `/bmad:bmm:workflows:correct-course` to analyze impact and update the plan. You can also manually adjust the remaining steps.

**Q: Can I use this for epics without a tech spec?**
A: No. The workflow requires a tech spec to understand story dependencies. Run `/bmad:bmm:workflows:epic-tech-context` first.

**Q: Does this work for all BMAD project types?**
A: Yes! It works for software projects, data projects, content projects - any project with epics and stories.

**Q: How accurate are the time estimates?**
A: Estimates are based on average story complexity. Your actual times may vary based on familiarity with codebase, tech stack, and blockers.

## Version History

- **v1.0.0** (2025-11-30): Initial release
  - Solo developer optimization
  - Team support
  - Dependency analysis
  - Time savings calculation
  - 23-step execution plan pattern (Epic 4 reference)

## Related Workflows

- **`/bmad:bmm:workflows:epic-tech-context`** - Create tech spec before using this workflow
- **`/bmad:bmm:workflows:workflow-status`** - Check "what should I do now?" during execution
- **`/bmad:bmm:workflows:correct-course`** - Navigate significant changes mid-sprint
- **`/bmad:bmm:workflows:retrospective`** - Run after epic completion to capture learnings

## Support

If you encounter issues:
1. Verify tech spec exists for the epic
2. Check that BMAD is properly installed (`bmad/_cfg/workflow-manifest.csv` exists)
3. Ensure sprint-status.yaml is up to date
4. Try running `/bmad:bmm:workflows:workflow-status` for diagnostics

## Author

Created by BMad Master for the BMAD Method (Brownfield Methodology for AI-Assisted Development)

## License

Part of BMAD Core - use freely in any BMAD project.
