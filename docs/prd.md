# PuzzleTrainer - Product Requirements Document

**Author:** Andrew
**Date:** 2025-11-24
**Version:** 1.0

---

## Executive Summary

PuzzleTrainer is a cognitive training application purpose-built for speed puzzlers who want to systematically improve their competitive performance. Unlike generic brain training apps that offer broad cognitive exercises, PuzzleTrainer targets the specific 21 cognitive skills that directly impact jigsaw puzzle solving speed - from visual pattern recognition and mental rotation to peripheral awareness and competition stress management.

The application serves as both a diagnostic tool (identifying specific skill weaknesses) and a training platform (providing targeted exercises to strengthen those skills). Built by an active speed puzzler for the speed puzzling community, PuzzleTrainer fills a gap where no dedicated training tools currently exist.

### What Makes This Special

**The 21-Skill Cognitive Model** - Through systematic first-principles analysis of what actually happens cognitively during speed puzzling, PuzzleTrainer is built on a comprehensive framework covering:
- Visual Processing (pattern recognition, color discrimination, peripheral awareness)
- Spatial Reasoning (mental rotation, shape matching, spatial memory)
- Motor Skills (fine motor speed, bimanual coordination)
- Executive Function (strategic prioritization, cognitive flexibility, error recovery)
- Memory (visual working memory, location recall)
- Endurance & Focus (sustained concentration, cognitive fatigue resistance)
- Performance Psychology (stress management, emotional regulation)

No other training app addresses this complete skill set because no one has mapped it before.

---

## Project Classification

**Technical Type:** Web Application (Cross-platform web + mobile-responsive)
**Domain:** General (Cognitive Training / Hobbyist Community)
**Complexity:** Low (Standard software practices; no regulatory requirements)

This is a personal project with community potential. The user (Andrew) is the primary customer and domain expert. Success is measured by personal utility and community adoption, not business metrics.

---

## Success Criteria

### Personal Success (Primary)
- **Daily utility**: Andrew uses the app at least 3x per week for training
- **Perceived improvement**: Training feels productive, not like a chore
- **Skill transfer**: Noticeable improvement in actual puzzle solving times
- **Weakness identification**: Assessment accurately identifies known problem areas

### Community Success (Secondary)
- **Adoption**: At least 2-3 speed puzzling friends try the app and provide feedback
- **Retention**: Friends continue using it after initial trial
- **Word of mouth**: Others in speed puzzling communities request access

### Product Success (Technical)
- **Stability**: App works reliably on both web and mobile browsers
- **Progress persistence**: Training data and progress never lost
- **Exercise quality**: Training exercises feel appropriately challenging and varied

---

## Product Scope

### MVP - Minimum Viable Product

**Core Capability 1: Skill Assessment**
- Diagnostic quiz covering key cognitive skill categories
- Scoring algorithm that identifies top 3-5 weakest skills
- Personalized training recommendations based on assessment results
- Ability to retake assessment to measure improvement over time

**Core Capability 2: Training Modules (4 initial)**
1. **Pattern Recognition Drills** - Image fragment matching, "find the piece" in cluttered fields
2. **Color Discrimination Trainer** - Gradient sorting, "odd one out" detection, subtle hue matching
3. **Mental Rotation Exercises** - Rotated piece identification, "same or different" pairs
4. **Visual Search Challenges** - Timed target finding in cluttered visual fields

**Core Capability 3: Progress Tracking**
- Track improvement per skill category over time
- Visual graphs showing training trends
- Session history with scores and duration
- Streak tracking for consistency motivation

**Core Capability 4: Gamification Foundation**
- Daily training streaks with visual feedback
- Achievement badges for milestones
- XP/level progression system
- Daily challenge feature

**Core Capability 5: Cross-Platform Access**
- Responsive web application (works on desktop, tablet, mobile)
- Offline capability for mobile use
- Progress synced across devices

### Growth Features (Post-MVP)

- **Peripheral Vision Training Module** - Central task with peripheral target detection
- **Competition Simulation Mode** - Pressure audio/visuals, opponent progress bars, timer stress
- **Additional Training Modules** - Covering remaining skills from the 21-skill model
- **AI-Adaptive Difficulty** - Real-time adjustment based on performance and fatigue detection
- **Comprehensive Analytics** - "Time leak analysis" showing specific weaknesses

### Vision Features (Future)

- **Multiplayer Training** - Head-to-head skill challenges, training partner matching
- **Community Leaderboards** - Compare progress with other speed puzzlers
- **Advanced Analytics Dashboard** - Detailed performance breakdowns
- **Physical Training Guidance** - Finger dexterity exercises, hand stretches, posture tips
- **Mobile App Store Release** - Native iOS/Android apps

---

## User Experience Principles

### Visual Personality
- **Clean and focused** - No visual clutter; training exercises need clear visual presentation
- **Progress-oriented** - Always show how the user is improving
- **Encouraging but not patronizing** - Celebrate wins without being cheesy
- **Speed puzzler aesthetic** - Subtle puzzle imagery, but not overwhelming

### Key Interactions

**Assessment Flow:**
1. User starts assessment → Clear instructions for each skill test
2. Timed exercises with immediate feedback
3. Results screen showing skill profile with strengths/weaknesses highlighted
4. Recommended training plan generated

**Training Flow:**
1. User selects training module (or follows recommendation)
2. Brief explanation of the exercise
3. Timed drill with real-time feedback
4. Score/improvement shown after each session
5. Progress toward next achievement/level displayed

**Progress Review Flow:**
1. Dashboard shows overall skill levels
2. Drill into specific skills to see trend graphs
3. View session history and streaks
4. See achievements earned and next milestones

---

## Functional Requirements

### User Account & Data

- **FR1:** Users can create an account with email or continue as guest
- **FR2:** Users can log in and maintain sessions across devices
- **FR3:** Users can reset their password via email
- **FR4:** Users can view and edit their profile settings
- **FR5:** Guest users can convert to full accounts without losing progress
- **FR6:** All user progress and training data persists across sessions

### Skill Assessment

- **FR7:** Users can take a comprehensive skill assessment quiz
- **FR8:** Assessment covers all major cognitive skill categories (visual, spatial, memory, executive function)
- **FR9:** System calculates skill scores and identifies top weaknesses
- **FR10:** Users can view detailed assessment results with skill breakdown
- **FR11:** System generates personalized training recommendations based on results
- **FR12:** Users can retake assessment to measure improvement over time
- **FR13:** System tracks assessment history and shows progress between assessments

### Training Modules

- **FR14:** Users can browse available training modules by skill category
- **FR15:** Users can start a training session for any unlocked module
- **FR16:** Each training module provides clear instructions before exercises begin
- **FR17:** Training exercises present timed challenges appropriate to the skill being trained
- **FR18:** System provides immediate feedback during exercises (correct/incorrect)
- **FR19:** System calculates and displays session score upon completion
- **FR20:** Users can adjust difficulty level within training modules
- **FR21:** System tracks performance metrics for each training session

**Pattern Recognition Module:**
- **FR22:** Users can practice identifying image fragments in larger images
- **FR23:** Users can practice "find the piece" exercises with cluttered visual fields
- **FR24:** Difficulty scales via fragment size, noise level, and time pressure

**Color Discrimination Module:**
- **FR25:** Users can practice gradient sorting exercises
- **FR26:** Users can practice "odd color out" detection challenges
- **FR27:** Users can practice subtle hue matching tasks
- **FR28:** Difficulty scales via color distance (delta-E) and number of options

**Mental Rotation Module:**
- **FR29:** Users can practice identifying rotated piece pairs (same/different)
- **FR30:** Users can practice matching pieces at various rotation angles
- **FR31:** Difficulty scales via rotation degrees and shape complexity

**Visual Search Module:**
- **FR32:** Users can practice timed target-finding in cluttered fields
- **FR33:** Users can practice color target hunts
- **FR34:** Difficulty scales via target count, distractor density, and field size

### Progress Tracking

- **FR35:** Users can view a dashboard showing overall skill levels
- **FR36:** Users can view trend graphs for each skill category over time
- **FR37:** Users can view complete session history with scores and dates
- **FR38:** Users can see current training streak and streak history
- **FR39:** System displays improvement metrics (percentage gains, personal bests)
- **FR40:** Users can export their progress data

### Gamification

- **FR41:** System tracks daily training streaks
- **FR42:** Users receive visual feedback and encouragement for maintaining streaks
- **FR43:** Users earn XP for completing training sessions
- **FR44:** Users level up based on accumulated XP
- **FR45:** Users earn achievement badges for specific milestones
- **FR46:** Users can view all available and earned achievements
- **FR47:** System presents daily challenges with bonus rewards
- **FR48:** Users can view their current level and progress toward next level

### Settings & Preferences

- **FR49:** Users can toggle sound effects on/off
- **FR50:** Users can adjust default difficulty preferences
- **FR51:** Users can enable/disable notifications (if applicable)
- **FR52:** Users can choose color theme (light/dark mode)
- **FR53:** Users can enable accessibility features (color blindness modes)

---

## Non-Functional Requirements

### Performance

- **NFR1:** Training exercises must load within 2 seconds on standard broadband
- **NFR2:** Exercise interactions must respond within 100ms to feel snappy
- **NFR3:** App must function smoothly on mobile devices (no lag during timed exercises)
- **NFR4:** Image assets must be optimized for fast loading without quality loss

### Accessibility

- **NFR5:** App must support color blindness modes for color discrimination exercises
- **NFR6:** All interactive elements must be keyboard accessible
- **NFR7:** Text must maintain readable contrast ratios (WCAG AA)
- **NFR8:** Touch targets must be appropriately sized for mobile use

### Data & Privacy

- **NFR9:** User data must be stored securely with encryption at rest
- **NFR10:** No user data shared with third parties
- **NFR11:** Users can delete their account and all associated data
- **NFR12:** Progress data must sync reliably across devices

### Offline & Reliability

- **NFR13:** Core training exercises must work offline on mobile
- **NFR14:** Progress made offline must sync when connection restored
- **NFR15:** App must gracefully handle connection interruptions mid-session
- **NFR16:** No training progress should ever be lost due to technical issues

### Browser Support

- **NFR17:** App must work on Chrome, Firefox, Safari, and Edge (latest 2 versions)
- **NFR18:** App must be fully functional on iOS Safari and Android Chrome
- **NFR19:** Responsive design must adapt to screen sizes from 320px to 2560px

---

## Appendix: 21-Skill Cognitive Model Reference

The complete cognitive model from brainstorming informs all training design:

| Category | Skills |
|----------|--------|
| Visual Processing | Pattern Recognition, Visual Search Efficiency, Color Discrimination, Peripheral Awareness, Chunking/Gestalt |
| Spatial Reasoning | Shape Matching, Mental Rotation, Spatial Memory |
| Motor Skills | Fine Motor Speed, Bimanual Coordination, Hand-to-Hand Transfer |
| Executive Function | Strategic Prioritization, Categorization/Sorting, Cognitive Flexibility, Error Detection & Recovery |
| Memory | Visual Working Memory, Location Memory |
| Endurance & Focus | Sustained Concentration, Cognitive Endurance |
| Performance Psychology | Stress Management, Emotional Regulation, Flow State Maintenance |

MVP covers the most transferable skills. Future phases expand to cover the complete model.

---

_This PRD captures the complete requirements for PuzzleTrainer - a cognitive training app built by a speed puzzler, for speed puzzlers._

_Created through collaborative discovery between Andrew and AI facilitator._
