# Progression

- Lessons inside a unit open in order.
- Every unit test is open from the start, even in units whose lessons are still locked. Players who already know the material can test out of one unit or several in a row.
- Passing a unit's test opens the first lesson of the next unit. The skipped lessons stay available to practice.
- A section opens when the previous section's final test is passed.
- Progress is stored as a list of completed node indexes. The rules live in src/lib/progress.ts.
