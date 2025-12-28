# Implement Story Complete - Full Story Lifecycle Orchestrator

<workflow>

<critical>The workflow execution engine is governed by: {project-root}/.bmad/core/tasks/workflow.xml</critical>
<critical>You MUST have already loaded and processed: {installed_path}/workflow.yaml</critical>
<critical>Communicate in {communication_language}, tailored to {user_skill_level}</critical>
<critical>This workflow orchestrates the COMPLETE story lifecycle using Task tool for context management</critical>
<critical>Execute continuously until story status is "done" or max iterations reached</critical>
<critical>REQUIRED: story_id parameter must be provided (format: "1-2" for epic 1, story 2)</critical>

---

## Workflow Overview

This workflow automates the entire BMAD story implementation lifecycle by orchestrating multiple workflows in sequence with automatic context clearing between major steps.

**Complete Sequence:**
1. Create Story (if backlog) → Story Context → **Analyze Test Needs** → ATDD (if needed) → Dev Story → Test Automate (if needed) → Test Review (if needed) → Code Review → (loop if needed) → Done

**Key Features:**
- Automatic context clearing between workflows (like manual `/clear` commands)
- **Smart test detection** - Automatically skips ATDD, test automation, and test review for stories that don't need them (documentation, config, etc.)
- Smart resume from current status (skips completed steps)
- Iteration loop for code review follow-ups (max 5 iterations)
- Stops and reports if fatal errors occur

---

<step n="1" goal="Validate story_id and check current status">

<critical>story_id parameter is REQUIRED</critical>

<check if="{{story_id}} is empty">
  <output>❌ **Error: Missing Required Parameter**

**Usage:**
`/bmad:bmm:workflows:implement-story-complete story_id="1-2"`

Where "1-2" means Epic 1, Story 2.
  </output>
  <action>HALT - Missing story_id parameter</action>
</check>

<action>Validate story_id format matches "number-number" (e.g., "1-2", "3-5")</action>

<check if="invalid format">
  <output>❌ **Invalid Story ID Format**

Story ID must be "epic-story" using numbers only.
Examples: "1-2" ✓, "3-5" ✓

Provided: {{story_id}}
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

<action>Find story entry matching story_id (e.g., "1-2-feature-name" starts with "1-2-")</action>
<action>Extract story_key and current_status</action>

<check if="story not found">
  <output>❌ **Story Not Found**

Story `{{story_id}}` not found in sprint-status.yaml.

Run `/bmad:bmm:workflows:sprint-planning` to refresh or verify epic/story numbers.
  </output>
  <action>HALT - Story not found</action>
</check>

<output>🚀 **Story Implementation Orchestrator**

**Story:** {{story_key}}
**Current Status:** {{current_status}}

**Execution Plan:**
This workflow will run the necessary workflows in sequence with automatic context clearing between each major step. Progress is tracked in sprint-status.yaml.

Starting orchestration...
</output>

<action>Set max_iterations = 5</action>
<action>Set iteration_count = 0</action>

</step>

---

<step n="2" goal="Execute workflow sequence based on current status">

<action>Determine starting point based on current_status:
- "backlog" → Start at create-story
- "ready-for-dev" → Start at ATDD
- "in-progress" → Start at dev-story
- "review" → Start at code-review
- "done" → Exit (already complete)
</action>

<check if="current_status is 'done'">
  <output>✅ **Story Already Complete**

Story {{story_key}} is marked "done" in sprint-status.yaml.

**Next Steps:**
- `/bmad:bmm:workflows:create-story` - Create next story
- `/bmad:bmm:workflows:sprint-status` - Check sprint progress
- `/bmad:bmm:workflows:retrospective` - If epic complete
  </output>
  <action>EXIT - Story complete</action>
</check>

<!-- Main Orchestration Loop -->
<action>Begin orchestration loop - will execute workflows until story is done or error occurs</action>

<!-- Step 2.1: Create Story (if needed) -->
<anchor id="run_create_story"></anchor>

<check if="current_status is 'backlog'">
  <output>📝 **Step 1/7: Creating Story**

Using Task tool to run create-story workflow with fresh context...
  </output>

  <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Create story {{story_id}}"
- prompt: "Run the slash command `/bmad:bmm:workflows:create-story` to create the next story. The story should be {{story_key}} based on sprint-status.yaml. AUTO-CONTINUE through all checkpoints by automatically selecting 'c' (Continue) without waiting for user input. Wait for it to complete and report the result."
- model: "sonnet"
  </action>

  <action>Wait for Task completion and check result</action>

  <check if="Task failed or error reported">
    <output>❌ **Story Creation Failed**

Error: {{task_error_details}}

**To Resume:**
Fix the issue and re-run: `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
    </output>
    <action>HALT - Story creation error</action>
  </check>

  <output>✅ Step 1/7 Complete

**Context cleared automatically** - Task agent completed
  </output>

  <action>Re-read {sprint_status} to get updated status</action>
  <action>Update current_status from file</action>

  <check if="current_status is not 'ready-for-dev'">
    <output>⚠️ Unexpected status "{{current_status}}" after create-story (expected "ready-for-dev")

Check sprint-status.yaml manually and re-run if needed.
    </output>
    <action>HALT - Unexpected status</action>
  </check>
</check>

<!-- Step 2.2: Story Context -->
<anchor id="run_story_context"></anchor>

<check if="current_status is 'ready-for-dev'">
  <output>📋 **Step 2/7: Analyzing Story Context**

Using Task tool to run story-context workflow with fresh context...
  </output>

  <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Story context for {{story_id}}"
- prompt: "Run the slash command `/bmad:bmm:workflows:story-context` for story {{story_key}}. Analyze the story context. AUTO-CONTINUE through all checkpoints without waiting for user input. Wait for completion and report the result."
- model: "haiku"
  </action>

  <action>Wait for Task completion</action>

  <check if="Task failed">
    <output>❌ **Story Context Failed**

Error: {{task_error_details}}

**To Resume:**
Fix the issue and re-run: `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
    </output>
    <action>HALT - Story context error</action>
  </check>

  <output>✅ Step 2/7 Complete

**Context cleared automatically** - Task agent completed
  </output>

  <action>Status remains "ready-for-dev" after story context analysis</action>
</check>

<!-- Step 2.2b: Determine if Tests are Needed -->
<anchor id="check_tests_needed"></anchor>

<check if="current_status is 'ready-for-dev'">
  <output>🔍 **Analyzing Test Requirements**

Reading story file to determine if ATDD, test automation, and test review are needed...
  </output>

  <action>Find and read story file for {{story_key}}:
- Look in {story_dir} for files matching pattern "*{{story_id}}*.md"
- Read the complete story content
  </action>

  <action>Analyze story to determine if tests are required based on:
1. **Story Type/Category**: Check for indicators like "Documentation", "Config", "Refactor", "Infrastructure"
2. **Code Changes**: Does story involve backend/frontend code changes?
3. **Acceptance Criteria**: Are there testable acceptance criteria?
4. **Test Required Flag**: Check story metadata for "Tests Required: Yes/No"
5. **Story Description**: Does it describe behavioral changes that need verification?

**Decision Logic:**
- If story type is "Documentation", "Configuration", "Infrastructure Setup" → tests_required = false
- If story has "Tests Required: No" metadata → tests_required = false
- If story has no acceptance criteria or purely architectural/setup → tests_required = false
- Otherwise → tests_required = true
  </action>

  <check if="tests_required is false">
    <output>⏭️ **Tests Not Required**

Based on story analysis, this story does not require ATDD, test automation, or test review.

**Reason:** {{test_skip_reason}}

**Skipping:**
- ⏭️ Step 3: ATDD (not needed)
- ⏭️ Step 5: Test Automation (not needed)
- ⏭️ Step 6: Test Review (not needed)

Proceeding directly to implementation...
    </output>
    <action>Set skip_tests = true</action>
  </check>

  <check if="tests_required is true">
    <output>✅ **Tests Required**

Based on story analysis, this story requires full test coverage.

**Will Execute:**
- ✓ Step 3: ATDD (write failing tests first)
- ✓ Step 5: Test Automation (expand coverage)
- ✓ Step 6: Test Review (validate quality)

Proceeding with ATDD...
    </output>
    <action>Set skip_tests = false</action>
  </check>
</check>

<!-- Step 2.3: ATDD (Conditional) -->
<anchor id="run_atdd"></anchor>

<check if="current_status is 'ready-for-dev' AND skip_tests is false">
  <output>🧪 **Step 3/7: Writing Failing Acceptance Tests (ATDD)**

Using Task tool to run ATDD workflow with fresh context...
  </output>

  <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Run ATDD for story {{story_id}}"
- prompt: "Load the TEA (Test Architect) agent by running `/bmad:bmm:agents:tea`. Once the TEA agent is loaded, invoke the *atdd command for story {{story_key}}. Write failing acceptance tests before implementation. AUTO-CONTINUE through all checkpoints without waiting for user input. Wait for completion and report the result."
- model: "sonnet"
  </action>

  <action>Wait for Task completion</action>

  <check if="Task failed">
    <output>❌ **ATDD Failed**

Error: {{task_error_details}}

**To Resume:**
Fix the issue and re-run: `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
    </output>
    <action>HALT - ATDD error</action>
  </check>

  <output>✅ Step 3/7 Complete

**Context cleared automatically** - Task agent completed
  </output>

  <action>Update current_status to indicate ATDD is complete (status likely still "ready-for-dev", will change after dev-story)</action>
</check>

<check if="current_status is 'ready-for-dev' AND skip_tests is true">
  <output>⏭️ **Step 3/7: ATDD - Skipped** (not required for this story)
  </output>
</check>

<!-- Step 2.4: Dev Story -->
<anchor id="run_dev_story"></anchor>

<check if="current_status is 'ready-for-dev' OR current_status is 'in-progress'">
  <output>💻 **Step 4/7: Implementing Story**

{{if iteration_count > 0}}📌 **Review Iteration {{iteration_count}}** - Addressing code review findings{{endif}}

Using Task tool to run dev-story workflow with fresh context...
  </output>

  <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Develop story {{story_id}}{{if iteration_count > 0}} (review iteration {{iteration_count}}){{endif}}"
- prompt: "Run the slash command `/bmad:bmm:workflows:dev-story` for story {{story_key}}. Implement all tasks using TDD red-green-refactor. {{if iteration_count > 0}}This is a review follow-up iteration - address the code review findings.{{endif}} AUTO-CONTINUE through all checkpoints without waiting for user input. Wait for completion and report the result."
- model: "sonnet"
  </action>

  <action>Wait for Task completion</action>

  <check if="Task failed">
    <output>❌ **Development Failed**

Error: {{task_error_details}}

**To Resume:**
Fix the issue and re-run: `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
    </output>
    <action>HALT - Dev story error</action>
  </check>

  <output>✅ Step 4/7 Complete

**Context cleared automatically** - Task agent completed
  </output>

  <action>Re-read {sprint_status} to get updated status</action>
  <action>Update current_status from file</action>

  <check if="current_status is not 'review'">
    <output>⚠️ Unexpected status "{{current_status}}" after dev-story (expected "review")

Check sprint-status.yaml manually and re-run if needed.
    </output>
    <action>HALT - Unexpected status</action>
  </check>
</check>

<!-- Step 2.4b: Git Commit After Dev -->
<anchor id="commit_after_dev"></anchor>

<output>💾 **Committing Implementation**

Creating git commit for story {{story_key}} implementation...
</output>

<action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Git commit after dev {{story_id}}"
- prompt: "Create a git commit for the implementation work just completed for story {{story_key}}. Run git status, git diff, and then create a commit with an appropriate message describing the implementation. Include the co-author footer as usual. Report the commit hash when done."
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

<output>✅ Implementation Committed

**Context cleared automatically** - Task agent completed

---
</output>

<!-- Step 2.5: Test Automation (Conditional) -->
<anchor id="run_test_automate"></anchor>

<check if="current_status is 'review' AND skip_tests is false">
  <output>🔧 **Step 5/7: Expanding Test Automation**

Using Task tool to run test automation workflow with fresh context...
  </output>

  <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Test automation for story {{story_id}}"
- prompt: "Load the TEA (Test Architect) agent by running `/bmad:bmm:agents:tea`. Once the TEA agent is loaded, invoke the *automate command for story {{story_key}}. Expand test automation coverage after implementation. AUTO-CONTINUE through all checkpoints without waiting for user input. Wait for completion and report the result."
- model: "haiku"
  </action>

  <action>Wait for Task completion</action>

  <check if="Task failed">
    <output>❌ **Test Automation Failed**

Error: {{task_error_details}}

**To Resume:**
Fix the issue and re-run: `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
    </output>
    <action>HALT - Test automation error</action>
  </check>

  <output>✅ Step 5/7 Complete

**Context cleared automatically** - Task agent completed
  </output>
</check>

<check if="current_status is 'review' AND skip_tests is true">
  <output>⏭️ **Step 5/7: Test Automation - Skipped** (not required for this story)
  </output>
</check>

<!-- Step 2.6: Test Review (Conditional) -->
<anchor id="run_test_review"></anchor>

<check if="current_status is 'review' AND skip_tests is false">
  <output>🔍 **Step 6/7: Reviewing Test Quality**

Using Task tool to run test review workflow with fresh context...
  </output>

  <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Test review for story {{story_id}}"
- prompt: "Load the TEA (Test Architect) agent by running `/bmad:bmm:agents:tea`. Once the TEA agent is loaded, invoke the *test-review command for story {{story_key}}. Review test quality and coverage. AUTO-CONTINUE through all checkpoints without waiting for user input. Wait for completion and report the result."
- model: "haiku"
  </action>

  <action>Wait for Task completion</action>

  <check if="Task failed">
    <output>❌ **Test Review Failed**

Error: {{task_error_details}}

**To Resume:**
Fix the issue and re-run: `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
    </output>
    <action>HALT - Test review error</action>
  </check>

  <output>✅ Step 6/7 Complete

**Context cleared automatically** - Task agent completed
  </output>
</check>

<check if="current_status is 'review' AND skip_tests is true">
  <output>⏭️ **Step 6/7: Test Review - Skipped** (not required for this story)
  </output>
</check>

<!-- Step 2.7: Code Review -->
<anchor id="run_code_review"></anchor>

<check if="current_status is 'review'">
  <output>👁️ **Step 7/7: Code Review**

Using Task tool to run code review workflow with fresh context...
  </output>

  <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Code review for story {{story_id}}"
- prompt: "Run the slash command `/bmad:bmm:workflows:code-review` for story {{story_key}}. Perform adversarial senior developer review. AUTO-CONTINUE through all checkpoints without waiting for user input. Wait for completion and report the result."
- model: "sonnet"
  </action>

  <action>Wait for Task completion</action>

  <check if="Task failed with fatal error">
    <output>❌ **Code Review Failed**

Error: {{task_error_details}}

**To Resume:**
Fix the issue and re-run: `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
    </output>
    <action>HALT - Code review fatal error</action>
  </check>

  <output>✅ Step 7/7 Complete

**Context cleared automatically** - Task agent completed
  </output>

  <action>Re-read {sprint_status} to check final status</action>
  <action>Update current_status from file</action>

  <!-- Step 2.7b: Git Commit After Code Review -->
  <anchor id="commit_after_review"></anchor>

  <output>💾 **Committing Code Review**

Creating git commit for code review completion...
  </output>

  <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Git commit after code review {{story_id}}"
- prompt: "Create a git commit for the code review just completed for story {{story_key}}. This may include review notes appended to the story file and any review-related changes. Run git status, git diff, and create a commit with an appropriate message. Include the co-author footer. Report the commit hash when done."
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

  <output>✅ Code Review Committed

**Context cleared automatically** - Task agent completed

---
  </output>

  <!-- Check if done or needs iteration -->
  <check if="current_status is 'done'">
    <!-- Step 2.7c: Final Git Commit When Story Done -->
    <anchor id="commit_story_done"></anchor>

    <output>💾 **Final Story Commit**

Creating final git commit for completed story {{story_key}}...
    </output>

    <action>Use Task tool with:
- subagent_type: "general-purpose"
- description: "Final git commit for story {{story_id}}"
- prompt: "Create a final git commit for story {{story_key}} which is now complete. Run git status, git diff, and create a commit with a message indicating the story is done and all acceptance criteria are met. Include the co-author footer. Report the commit hash when done."
- model: "haiku"
    </action>

    <action>Wait for Task completion</action>

    <check if="Task failed">
      <output>⚠️ **Git Commit Failed**

Error: {{task_error_details}}

This is non-fatal - story is still marked done.
You can commit manually later.
      </output>
      <action>Continue (non-fatal)</action>
    </check>

    <output>✅ Story Committed

**Context cleared automatically** - Task agent completed

---
    </output>

    <output>🎉 **Story Implementation COMPLETE!**

**Story:** {{story_key}}
**Final Status:** done
**Total Review Iterations:** {{iteration_count}}

All acceptance criteria satisfied, tests passing, code quality validated.

**Next Steps:**
- `/bmad:bmm:workflows:create-story` - Start next story
- `/bmad:bmm:workflows:sprint-status` - Check sprint progress
- `/bmad:bmm:workflows:retrospective` - If epic complete
    </output>
    <action>EXIT - Success!</action>
  </check>

  <check if="current_status is 'in-progress'">
    <action>Code review found issues - increment iteration counter</action>
    <action>iteration_count = iteration_count + 1</action>

    <check if="iteration_count >= max_iterations">
      <output>🛑 **Maximum Iterations Reached**

Completed {{iteration_count}} dev-review cycles but story still not done.

**Current Status:** in-progress (code review found issues)

**Manual Intervention Required:**
Review code review findings and either:
1. Continue manually with `/bmad:bmm:workflows:dev-story` and `/bmad:bmm:workflows:code-review`
2. Fix issues and re-run `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
3. Override status to "done" in sprint-status.yaml if actually complete
      </output>
      <action>HALT - Too many iterations</action>
    </check>

    <output>🔄 **Code Review Found Issues - Iterating**

Code review identified issues to address.

**Iteration:** {{iteration_count}} of {{max_iterations}}
**Next:** Looping back to dev-story with fresh context...
    </output>

    <action>Loop back to run_dev_story anchor to address review findings</action>
    <goto>run_dev_story</goto>
  </check>

  <check if="current_status is neither 'done' nor 'in-progress'">
    <output>⚠️ Unexpected status "{{current_status}}" after code review

Expected "done" or "in-progress". Check sprint-status.yaml manually.
    </output>
    <action>HALT - Unexpected status</action>
  </check>
</check>

</step>

---

## Error Recovery & Smart Resume

If this workflow halts due to an error:

1. **Review the error message** - Identifies the specific problem
2. **Fix the issue manually** - Address the root cause
3. **Re-run the workflow** - Same command: `/bmad:bmm:workflows:implement-story-complete story_id="{{story_id}}"`
4. **Smart Resume** - Checks current status and skips completed steps automatically

## State Flow Diagram

```
backlog → [create-story] → ready-for-dev
                                ↓
                         [story-context]
                                ↓
                         [analyze-tests?]
                          ↙            ↘
                    tests needed    tests NOT needed
                         ↓                  ↓
                    [atdd]            (skip ATDD)
                         ↓                  ↓
                         └──→ [dev-story] ←┘
                                   ↓
                                review
                          ↙            ↘
                    tests needed    tests NOT needed
                         ↓                  ↓
                   [automate]         (skip automate)
                         ↓                  ↓
                   [test-review]      (skip test-review)
                         ↓                  ↓
                         └─→ [code-review] ←┘
                                   ↓
                             done ✓ or in-progress
                                   ↓
                              (if in-progress)
                                   ↓
                          [loop to dev-story]
                           (max 5 iterations)
```

Each workflow runs in a fresh Task agent, automatically clearing context between steps.

**Test Detection Logic:**
- Documentation stories → Skip tests
- Configuration stories → Skip tests
- Stories with "Tests Required: No" → Skip tests
- Stories with testable acceptance criteria → Include tests
- Code/behavior changes → Include tests

</workflow>
