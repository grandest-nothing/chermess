# Progression

- Lessons inside a unit open in order.
- Each unit's test is open as soon as the unit itself is open, even if its lessons are not finished. This lets players who already know the material test out.
- Passing a unit's test opens the first lesson of the next unit. The skipped lessons stay available to practice.
- Unit 1 of each section is open from the start of that section's first reachable unit; a section opens when the previous section's final test is passed.
- Progress is stored as a list of completed node indexes. The rules live in src/lib/progress.ts.
