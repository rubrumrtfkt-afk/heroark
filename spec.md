I want to build an app to guide me through 2027. The instructions:
  # Project: HeroArk — Training Periodization PWA

  ## 1. Project Overview

  Build a fully functional Progressive Web App (PWA), optimized primarily for mobile devices, to track my calisthenics training program throughout 2027.

  My main goal is to achieve an **unassisted Full Planche**, while maintaining and improving my **Full Front Lever** strength.

  The application should work as a personal training tracker. I want to open it on my phone, see exactly what workout is scheduled for the day, perform the exercises, track rest intervals, log my results, and monitor my progress throughout the year.

  I do not want a static dashboard or a visual-only prototype. I want a functional application with persistent data storage and a mobile-first user experience.

  ---

  ## 2. Athlete Profile

  Use the following information as the initial athlete configuration:

  - Age: 28.
  - Weight: approximately 70 kg.
  - Height: 174 cm.
  - Training frequency: 4 workouts per cycle.
  - Recovery: always one rest day between workouts.
  - Primary goal: achieve an unassisted Full Planche.
  - Secondary goal: maintain and improve Full Front Lever strength.
  - Current Planche level: Full Planche with resistance band assistance, holding for less than 5 seconds.
  - Current Front Lever level: Full Front Lever negative, 1 Full Front Lever Pull-up, and the ability to hold the Full position during the return.
  - Available equipment: fully equipped gym.
  - Current joint discomfort: none.

  ### Training priorities

  - 60%: Planche-specific development.
  - 25%: Supporting muscle development.
  - 15%: Front Lever maintenance and improvement.

  These percentages represent training priorities, not mandatory set distributions.

  ---

  ## 3. Training Schedule

  Training follows a continuous eight-day cycle:

  | Cycle Day | Activity |
  |---|---|
  | Day 1 | Workout A — Planche Strength |
  | Day 2 | Rest |
  | Day 3 | Workout B — Front Lever Strength |
  | Day 4 | Rest |
  | Day 5 | Workout C — Planche Volume |
  | Day 6 | Rest |
  | Day 7 | Workout D — Planche + Front Lever Endurance |
  | Day 8 | Rest |

  After Day 8, restart the cycle.

  **Important:** Do not assign workouts to fixed weekdays. The calendar must follow the actual training cycle, even when dates change.

  The cycle start date must be configurable.

  The application should display:
  - Today's workout.
  - Next scheduled workout.
  - Days remaining until the next workout.
  - Completed workout history.
  - Rest days.
  - The abilit
  ──── (460 lines hidden) ───────────────────────────────────────────────────────────────
  raining consistency indicator.
  - Visual calendar.
  - Dedicated static hold stopwatch.
  - Fatigue tracking.

  ---

  # 12. Completion Criteria

  The project is considered complete only when:

  - [ ] The PWA can be installed on a smartphone.
  - [ ] All four workouts are configured.
  - [ ] The eight-day training cycle works correctly.
  - [ ] The dashboard correctly identifies training and rest days.
  - [ ] Every exercise can be tracked.
  - [ ] The rest timer works correctly.
  - [ ] Training history persists after closing and reopening the app.
  - [ ] Charts reflect actual recorded results.
  - [ ] Resistance band management works.
  - [ ] Backup export and import work.
  - [ ] The app supports offline functionality.
  - [ ] The interface is optimized for mobile devices.

  ---

  # 13. Development Instructions

  I do not want just a visual demonstration or a prototype without functional features.

  I want a fully working product.

  Develop the project in stages:

  1. Define the application architecture.
  2. Create the data structure.
  3. Implement the training calendar and cycle.
  4. Build the dashboard.
  5. Build the workout execution interface.
  6. Implement the timer and set tracking.
  7. Implement history and charts.
  8. Implement persistence and backups.
  9. Configure PWA installation and offline functionality.
  10. Test the main user flows on mobile devices.

  Test each stage before considering it complete.

  Do not leave decorative buttons or simulated functionality.

  If simplification is necessary, prioritize in this order:

  1. Workout execution.
  2. Set tracking.
  3. Rest timer.
  4. Data persistence.
  5. Calendar.
  6. History.
  7. Charts and additional features.

  **Expected Result:** A personal training application that I can install on my smartphone, open every day, and use to know exactly what I need to do to achieve the Full Planche in 2027 while maintaining my Front Lever progress.
  . P.S. build the application in stages, starting with the workout execution screen, set tracking, and eight-day training cycle, then refininf the visuals.
  Three details that I consider especially important:
  1. 8-day cycle: prevents the app from scheduling two workouts back-to-back due to the transition between weeks.
  2. Resistance band tracking: allows you to measure your actual progress in the plank, even before you’re able to hold it without assistance.
  3. Per-set logging: helps you determine whether you are improving in strength, volume, or endurance, rather than relying solely on a subjective sense of progress.