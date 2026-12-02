---
problem: Backup restore fails
order: 8
---

**Problem**: Settings → Backup & Restore rejects a file or rolls back after restore.

**Possible causes**

- The file is not a `rockfm-backup-1`/`rockfm-backup-2` document (renamed or truncated).
- The file was edited by hand and no longer parses.
- A v2 backup without a manifest is rejected by design.

**Steps**

1. Restore the ORIGINAL exported file, unedited.
2. The restore is transactional: a failure leaves the app exactly as it was.
3. Re-export a fresh backup on the source device and try again.

**Expected result**: either a complete restore, or a clean rollback with a message.

**Escalation**: if a pristine export still fails, file an issue with the error message
(**never** attach the backup file itself — it contains your listening history).
