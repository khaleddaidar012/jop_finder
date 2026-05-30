# System Analysis & Fix Tasks

## Problem
110 jobs fetched → 1 displayed after searching "fullstack"
`filterBySearch` only checks `title` and `company` — misses jobs with "full stack" in description.

## Root Causes
1. **filterBySearch too narrow** — only checks title + company, not description/location
2. **No compound-word matching** — "fullstack" ≠ "full stack", "nodejs" ≠ "node js"
3. **No progressive merge of all batches** — first batch triggers renderFullList, subsequent batches may be filtered inconsistently

## Tasks

### TASK 1: Fix filterBySearch compound words
- normalize "fullstack" → ["fullstack", "full stack"] 
- normalize "nodejs" → ["nodejs", "node.js", "node js"]
- Match any variant against title, company, description, location

### TASK 2: Ensure consistent filtering across all pipeline stages
- Verify `appendJobsProgressive` uses same filter logic
- Ensure no data loss between batches

### TASK 3: Verify AI enrichment renders in UI
- Check relevanceScore badge appears
- Check tags appear
- Check clarity badge appears

### TASK 4: Remove debug logging
- Remove `[FilterDebug]` lines from filters.js
- Remove `[Pipeline:Progressive]` verbose logs
- Keep only essential pipeline logs
