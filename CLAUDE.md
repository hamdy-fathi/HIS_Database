# HIS — Hospital Information System

These rules apply to the whole project (frontend now, backend later).
Read them before adding or changing anything.

## The 4 rules

1. **Hierarchy first.**
   Every file has one obvious home. If you can't tell where a file belongs,
   follow the folder map in the part's own `CLAUDE.md` — don't invent a new folder.

2. **Keep it simple.**
   Choose the plainest solution that works. No extra libraries, layers, or
   abstractions "for later". Add something only when it is needed today.

3. **Never write the same function twice.**
   Search before you write. If the same logic is needed in two places,
   move it to the shared folder and import it from there.

4. **Readable by anyone.**
   Clear, full names (`getPatientById`, not `gpb`). Small files.
   One component per file. Comments explain *why*, not *what*.

## Project parts

```
HIS/
├── CLAUDE.md      ← these rules
└── frontend/      ← Next.js + Tailwind CSS  (rules: frontend/CLAUDE.md)
```
