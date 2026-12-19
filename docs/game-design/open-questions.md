# Open questions

Unresolved gameplay and architecture decisions. Do not treat answers here as agreed.

## Resources and tuning

1. **Numeric defaults** — HP max, EP/MP pools, regen rates, fall damage formula refinements.
2. **EP on locomotion** — Should rolling always cost EP or only sprint/construction?
3. **Death penalty** — Checkpoint-only vs resource loss vs adventure-mode permadeath.
4. **MP regeneration** — Always-on vs rest/shrine-only vs biome-based.
5. **Exhaustion vs zero EP** — Separate debuff tier or hard block only?

## Elemental

6. **Elemental point economy** — Spent on unlocks vs passive accumulation only.
7. **Starting elements** — None vs starter trial element in tutorial.
8. **Reaction limits** — Max spread tiles, max chain depth, per-tick CPU budget.
9. **Lava / ice blocks** — New block ids vs temporary mutator overlays.
10. **Light/darkness** — Pure puzzle vs combat stealth.

## Abilities

11. **Cooldown presentation** — Global GCD vs per-ability only.
12. **Composition restrictions** — Allow triple-element recipes at launch?
13. **Friendly fire** — Relevant for co-op future.
14. **Channel interrupt rules** — All damage or threshold only.

## Progression

15. **XP curve** — Linear vs exponential; level cap.
16. **Soul Point respec** — Allowed, cost, lockout.
17. **Classless trees** — Single tree vs multiple optional tracks.
18. **Duplicate XP** — Per-adventure vs per-account discoveries.

## World integration

19. **Player edits in multiplayer** — N/A until networking scoped.
20. **Structural collapse** — Full physics vs cosmetic only.
21. **Water simulation** — Cellular automata vs static water blocks only.

## Persistence

22. **Save scumming** — Checkpoint autosave frequency.
23. **Cross-session abilities** — Which cooldowns persist across reload.

## Lab / verification

24. **When to register elemental scenarios** — After MVP ability or per-element.
25. **Automated regression** — Remains manual per repo policy; optional telemetry export from event log?

Update this file when decisions move to [design-decisions.md](./design-decisions.md).