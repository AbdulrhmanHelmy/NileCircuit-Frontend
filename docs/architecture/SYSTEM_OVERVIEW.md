# SYSTEM OVERVIEW

```mermaid
flowchart LR
Browser --> Router
Router --> HTML
Browser --> Query --> Spring
```

Only the navigation list needs live data. The shell remains available during backend cold starts.
See [the catalog flow decision](ADR/002-catalog.md) for the Phase 2 server adapter and fixture boundary.
