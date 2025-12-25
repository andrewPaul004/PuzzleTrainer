# Implement Epic Complete - Full Epic Lifecycle Orchestrator

<workflow>

<critical>The workflow execution engine is governed by: {project-root}/.bmad/core/tasks/workflow.xml</critical>
<critical>You MUST have already loaded and processed: {installed_path}/workflow.yaml</critical>
<critical>Communicate in {communication_language}, tailored to {user_skill_level}</critical>
<critical>This workflow orchestrates the COMPLETE epic lifecycle using Task tool for context management</critical>
<critical>Execute continuously until all stories are done</critical>
<critical>REQUIRED: epic_id parameter must be provided (format: "1" for epic 1)</critical>

---

## Workflow Overview

This workflow automates the entire BMAD epic implementation lifecycle by orchestrating epic tech context, all story implementations, and retrospective with automatic context clearing between major steps.

**Complete Sequence:**
1. Epic Tech Context → Clear → For each story: (Implement Story Complete → Clear) → Retrospective

**Key Features:**
- Automatic context clearing between workflows (like manual `/clear` commands)
- Smart skip of already-done stories (checks sprint-status.yaml)
- Pause and ask user if story fails/blocks
- Automatic retrospective when all stories complete

---

<step n="1" goal="Validate epic_id and prepare epic context">

<critical>epic_id parameter is REQUIRED</critical>

<check if="{{epic_id}} is empty">
  <output>❌ **Error: Missing Required Parameter**

**Usage:**
`/bmad:bmm:workflows:implement-epic-complete epic_id="1"`

Where "1" is the epic number.
  </output>
  <action>HALT - Missing epic_id parameter</action>
</check>

<action>Validate epic_id format matches a number (e.g., "1", "2", "3")</action>

<check if="invalid format">
  <output>❌ **Invalid Epic ID Format**

Epic ID must be a number only.
Examples: "1" ✓, "2" ✓, "3" ✓

Provided: {{epic_id}}
  </output>
  <action>HALT - Invalid format</action>
</check>

<action>Read {sprint_status} file completely</action>

<check if="file not found">
  <output>❌ **Sprint Status Not Found**

Run `/bmad:bmm:workflows:sprint-planning` first to initialize Phase 4.
  </output>
  <action>HALT - Missing sprint-status.yaml</action>
</check>

<output>🚀 **Epic Implementation Orchestrator**

**Epic:** Epic {{epic_id}}
**Phase:** Full lifecycle execution

**Execution Plan:**
1. 📋 Epic Tech Context (with epic-specific context)
2. 🧹 Clear Context
3. 🔄 For each story in Epic {{epic_id}}:
   - ✅ Skip if already DONE
   - 🎯 Run implement-story-complete
   - 🧹 Clear Context
   - ⏸️ Pause if blocked
4. 🧹 Clear Context
5. 🎊 Retrospective (after all stories done)

Starting orchestration...
</output>

</step>

---

<step n="2" goal="Run Epic Tech Context">

<output>📋 **Step 1: Epic Tech Context**

Generating comprehensive technical specification for Epic {{epic_id}}...

Using Task tool with fresh context...
</output>

<action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Epic tech context for epic {{epic_id}}"
- prompt: "Run the slash command `/bmad:bmm:workflows:epic-tech-context` for epic {{epic_id}}. Generate the comprehensive technical specification. AUTO-CONTINUE through all checkpoints by automatically selecting 'c' (Continue) without waiting for user input. Wait for completion and report the result."
- model: "sonnet"
</action>

<action>Wait for Task completion and check result</action>

<check if="Task failed or error reported">
  <output>❌ **Epic Tech Context Failed**

Error: {{task_error_details}}

**To Resume:**
Fix the issue and re-run: `/bmad:bmm:workflows:implement-epic-complete epic_id="{{epic_id}}"`
  </output>
  <action>HALT - Epic tech context error</action>
</check>

<output>✅ Step 1 Complete - Epic Tech Context Generated

**Context cleared automatically** - Task agent completed

---
</output>

<!-- Step 2b: Git Commit After Epic Tech Context -->
<output>💾 **Committing Epic Tech Context**

Creating git commit for epic {{epic_id}} tech context...
</output>

<action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Git commit epic tech context {{epic_id}}"
- prompt: "Create a git commit for the epic tech context document just created for Epic {{epic_id}}. Run git status, git diff, and create a commit with an appropriate message describing the tech context creation. Include the co-author footer. Report the commit hash when done."
- model: "haiku"
</action>

<action>Wait for Task completion</action>

<check if="Task failed">
  <output>⚠️ **Git Commit Failed**

Error: {{task_error_details}}

This is non-fatal - continuing with workflow.
You can commit manually later.
  </output>
  <action>Continue (non-fatal)</action>
</check>

<output>✅ Epic Tech Context Committed

**Context cleared automatically** - Task agent completed

---
</output>

</step>

---

<step n="3" goal="Extract story list from epic and sprint-status">

<output>📚 **Step 2: Analyzing Epic Stories**

Reading epic file and sprint status to identify stories...
</output>

<action>Find and read the epic file for Epic {{epic_id}}:
- Try whole file first: {output_folder}/*epic*.md containing "# Epic {{epic_id}}"
- Try sharded file: {output_folder}/*epic*/epic-{{epic_id}}.md
</action>

<check if="epic file not found">
  <output>❌ **Epic File Not Found**

Could not locate epic file for Epic {{epic_id}}.

Expected locations:
- {output_folder}/*epic*.md (whole file)
- {output_folder}/*epic*/epic-{{epic_id}}.md (sharded)

Verify epic exists and file location.
  </output>
  <action>HALT - Epic file not found</action>
</check>

<action>Parse epic file to extract all story IDs
- Look for story sections with format like "## Story {{epic_id}}-1:", "## Story {{epic_id}}-2:", etc.
- Or look for story listings in epic sections
- Extract story numbers (e.g., 1, 2, 3 from Epic 1 → "1-1", "1-2", "1-3")
</action>

<action>Re-read {sprint_status} to get current status of all stories</action>

<action>Build story queue:
- For each story in epic
- Check its status in sprint-status.yaml
- Add to queue if status is NOT "done"
- Track: story_id, story_key, current_status
</action>

<check if="all stories are already done">
  <output>🎉 **All Stories Already Complete!**

Epic {{epic_id}} has all stories marked "done" in sprint-status.yaml.

Proceeding directly to retrospective...
  </output>
  <action>Set story_queue = empty (skip to retrospective)</action>
  <goto>run_retrospective</goto>
</check>

<output>📝 **Story Queue Built**

**Epic {{epic_id}} Stories:**
{{for each story in story_queue}}
  - Story {{story.id}}: {{story.key}} (Status: {{story.status}})
{{endfor}}

**Total Stories:** {{total_count}}
**Already Done:** {{done_count}}
**Remaining:** {{queue_count}}

Proceeding with story implementations...

---
</output>

</step>

---

<step n="4" goal="Execute implement-story-complete for each queued story">

<action>Set story_index = 0</action>
<action>Set total_stories = length of story_queue</action>

<anchor id="process_next_story"></anchor>

<check if="story_index >= total_stories">
  <output>✅ **All Stories Complete!**

All {{total_stories}} stories have been successfully implemented.

Proceeding to retrospective...

---
  </output>
  <goto>run_retrospective</goto>
</check>

<action>Get current_story = story_queue[story_index]</action>
<action>story_num = story_index + 1</action>

<output>🎯 **Story {{story_num}} of {{total_stories}}**

**Story ID:** {{current_story.id}}
**Story Key:** {{current_story.key}}
**Current Status:** {{current_story.status}}

Running implement-story-complete with fresh context...
</output>

<action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Implement story {{current_story.id}}"
- prompt: "Run the slash command `/bmad:bmm:workflows:implement-story-complete story_id=\"{{current_story.id}}\"`. This will execute the complete story lifecycle (ATDD, dev, test, review). AUTO-CONTINUE through all checkpoints without waiting for user input. Wait for completion and report the result including final status."
- model: "sonnet"
</action>

<action>Wait for Task completion</action>

<check if="Task failed or reported error/blocker">
  <output>⚠️ **Story Implementation Blocked**

**Story:** {{current_story.key}}
**Issue:** {{task_error_details}}

**What would you like to do?**

**Options:**
a) **Skip this story** and continue with remaining stories
b) **Retry this story** (after you manually fix the issue)
c) **Abort epic** (stop entire epic implementation)

Please respond with: a, b, or c
  </output>

  <action>PAUSE - Wait for user input</action>

  <action>Read user response</action>

  <check if="user selected 'a' (skip)">
    <output>⏭️ Skipping Story {{current_story.key}} and continuing...

---
    </output>
    <action>story_index = story_index + 1</action>
    <goto>process_next_story</goto>
  </check>

  <check if="user selected 'b' (retry)">
    <output>🔄 Retrying Story {{current_story.key}}...

Please ensure you've fixed the issue before retrying.

---
    </output>
    <goto>process_next_story</goto>  <!-- Retry same story -->
  </check>

  <check if="user selected 'c' (abort)">
    <output>🛑 **Epic Implementation Aborted**

Stopped at Story {{current_story.key}}.

**To Resume:**
Fix the blocking issue and re-run:
`/bmad:bmm:workflows:implement-epic-complete epic_id="{{epic_id}}"`

The workflow will smart-resume from already-completed stories.
    </output>
    <action>HALT - User aborted epic</action>
  </check>

  <output>❌ Invalid response. Please respond with: a, b, or c</output>
  <goto>pause_for_user_input</goto>  <!-- Re-ask -->
</check>

<output>✅ Story {{story_num}} Complete - {{current_story.key}}

**Context cleared automatically** - Task agent completed

---
</output>

<action>story_index = story_index + 1</action>
<goto>process_next_story</goto>

</step>

---

<step n="5" goal="Run retrospective after all stories complete">

<anchor id="run_retrospective"></anchor>

<output>🎊 **Step 3: Epic Retrospective**

All stories for Epic {{epic_id}} are complete!

Running retrospective to review success, extract lessons, and inform next epic...

**Context cleared automatically before retrospective**

Using Task tool with fresh context...
</output>

<action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Retrospective for epic {{epic_id}}"
- prompt: "Run the slash command `/bmad:bmm:workflows:retrospective` for epic {{epic_id}}. Review overall epic success, extract lessons learned, and explore if new information emerged. AUTO-CONTINUE through all checkpoints without waiting for user input. Wait for completion and report the result."
- model: "sonnet"
</action>

<action>Wait for Task completion</action>

<check if="Task failed">
  <output>⚠️ **Retrospective Failed**

Error: {{task_error_details}}

All stories are complete, but retrospective encountered an issue.

**To Run Retrospective Manually:**
`/bmad:bmm:workflows:retrospective epic_id="{{epic_id}}"`
  </output>
  <action>Continue (non-fatal - epic is still done)</action>
</check>

<output>✅ Retrospective Complete

**Context cleared automatically** - Task agent completed

---
</output>

<!-- Step 5b: Git Commit After Retrospective -->
<output>💾 **Committing Epic Retrospective**

Creating git commit for epic {{epic_id}} retrospective...
</output>

<action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Git commit epic retro {{epic_id}}"
- prompt: "Create a git commit for the epic retrospective just completed for Epic {{epic_id}}. Run git status, git diff, and create a commit with an appropriate message describing the retrospective completion. Include the co-author footer. Report the commit hash when done."
- model: "haiku"
</action>

<action>Wait for Task completion</action>

<check if="Task failed">
  <output>⚠️ **Git Commit Failed**

Error: {{task_error_details}}

This is non-fatal - epic is still complete.
You can commit manually later.
  </output>
  <action>Continue (non-fatal)</action>
</check>

<output>✅ Epic Retrospective Committed

**Context cleared automatically** - Task agent completed

---
</output>

</step>

---

<step n="6" goal="Epic complete summary">

<output>🎉 **EPIC {{epic_id}} IMPLEMENTATION COMPLETE!**

**Summary:**
- ✅ Epic Tech Context Generated
- ✅ All Stories Implemented & Reviewed
- ✅ Retrospective Completed

**Artifacts Created:**
- Tech spec: {sprint_artifacts}/tech-spec-epic-{{epic_id}}.md
- Story files: {sprint_artifacts}/{{epic_id}}-*-*.md
- Retrospective: {sprint_artifacts}/epic-{{epic_id}}-retro-*.md

**Next Steps:**
- `/bmad:bmm:workflows:sprint-planning` - Check overall sprint progress
- `/bmad:bmm:workflows:implement-epic-complete epic_id="{{next_epic}}"` - Start next epic
- Review sprint-status.yaml for completion status

Epic {{epic_id}} is DONE! 🚀
</output>

</step>

---

## Error Recovery & Smart Resume

If this workflow halts due to an error:

1. **Review the error message** - Identifies the specific problem
2. **Fix the issue manually** - Address the root cause
3. **Re-run the workflow** - Same command: `/bmad:bmm:workflows:implement-epic-complete epic_id="{{epic_id}}"`
4. **Smart Resume** - Automatically skips already-done stories

## Epic Flow Diagram

```
Epic Tech Context
       ↓
   Clear Context
       ↓
Story Queue (non-done only)
       ↓
   ┌───────────────┐
   │ For each story│
   ├───────────────┤
   │ implement-    │
   │ story-        │ ← Pause & ask if blocked
   │ complete      │
   ├───────────────┤
   │ Clear Context │
   └───┬───────────┘
       │
       ↓
   All Done?
       ↓
   Clear Context
       ↓
   Retrospective
       ↓
   EPIC COMPLETE ✓
```

Each workflow runs in a fresh Task agent, automatically clearing context between steps.

</workflow>
