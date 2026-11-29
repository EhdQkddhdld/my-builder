# v3.5.1 — toast hotfix

Base main 97f497eb66bd2dbedac99427a26bb5132d11a150; HTML blob 89c95bca3a4f7c81a6c69e6da43679602ef100c9.

User approved shorter notifications and deduplication, release after QA. FAST_TRACK UI-only. Plain success notices 1000ms, Undo notices 2000ms, warnings and recovery actions retain 2200/6500ms. Replace stale plain notices, replace older Undo notices with newer Undo, preserve important warnings/actions. Ordinary navigation remains silent; blocked navigation feedback remains. Preserve Undo stack, confirmation dialogs, state/engine/Android. Only HTML and web version metadata for release.
