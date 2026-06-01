import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import * as logger from 'firebase-functions/logger';

admin.initializeApp();
const db = admin.firestore();

// ─── Constants ────────────────────────────────────────────────────────────────

/** Flag a user who completes this many tasks within the sliding window. */
const SUSPICIOUS_THRESHOLD = 10;

/** Sliding window length for the suspicious-activity check (1 hour). */
const SUSPICIOUS_WINDOW_MS = 60 * 60 * 1_000;

// ─── claimTask ────────────────────────────────────────────────────────────────

/**
 * Callable function invoked by the Flutter client when a user taps "Claim".
 *
 * Security checks (all server-side, cannot be bypassed by the client):
 *   1. Firebase Auth — user must be signed in.
 *   2. VPN / proxy detection — request IP is checked via ip-api.com.
 *   3. Task validity — task must exist and be active.
 *   4. Duplicate prevention — each task can only be claimed once per user.
 *   5. Suspicious-activity flag — auto-flags accounts with abnormal throughput.
 *
 * Points are NEVER written from the client; only this function can do it.
 */
export const claimTask = onCall(
  { region: 'us-central1', enforceAppCheck: false },
  async (request) => {
    // ── 1. Auth check ──────────────────────────────────────────────────────
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'You must be signed in to claim tasks.');
    }

    const uid = request.auth.uid;
    const data = request.data as { taskId?: unknown };
    const taskId = typeof data?.taskId === 'string' ? data.taskId.trim() : null;

    if (!taskId) {
      throw new HttpsError('invalid-argument', 'taskId must be a non-empty string.');
    }

    // ── 2. VPN / proxy check ───────────────────────────────────────────────
    const clientIp = request.rawRequest.ip ?? '';
    await assertNotVpn(clientIp);

    // ── 3 + 4. Atomic claim inside a Firestore transaction ─────────────────
    let pointsEarned = 0;

    await db.runTransaction(async (tx) => {
      const taskRef  = db.collection('tasks').doc(taskId);
      const userRef  = db.collection('users').doc(uid);
      const claimRef = userRef.collection('completedTasks').doc(taskId);

      const [taskSnap, claimSnap] = await Promise.all([
        tx.get(taskRef),
        tx.get(claimRef),
      ]);

      // Task must exist and be active.
      if (!taskSnap.exists) {
        throw new HttpsError('not-found', 'Task not found.');
      }
      const task = taskSnap.data()!;
      if (!task['isActive']) {
        throw new HttpsError('failed-precondition', 'This task is no longer active.');
      }

      // Reject duplicates.
      if (claimSnap.exists) {
        throw new HttpsError('already-exists', 'You have already claimed this task.');
      }

      pointsEarned = Number(task['points']) || 0;

      // Record the completion (includes IP for audit trail).
      tx.set(claimRef, {
        taskId,
        taskTitle: task['title'] ?? '',
        points: pointsEarned,
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
        clientIp,
      });

      // Increment points — only the Cloud Function has write access to this field.
      tx.update(userRef, {
        points: admin.firestore.FieldValue.increment(pointsEarned),
      });
    });

    // ── 5. Suspicious-activity check (best-effort, outside transaction) ────
    await checkAndFlagUser(uid).catch((err) =>
      logger.warn('Flag check failed for uid', uid, err)
    );

    return { success: true, pointsEarned };
  }
);

// ─── VPN / proxy detection ────────────────────────────────────────────────────

interface IpApiResponse {
  proxy?:   boolean;
  hosting?: boolean;
  query?:   string;
}

/**
 * Calls ip-api.com to detect VPN, proxy, and datacenter/hosting IPs.
 * Fails open (allows the request) if the external API is unreachable.
 *
 * ip-api.com free plan: HTTP only, 45 requests/min.
 * For production volume, replace with a paid service (e.g. ipqualityscore.com).
 */
async function assertNotVpn(ip: string): Promise<void> {
  // Skip the check in local development or for loopback addresses.
  if (!ip || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.')) {
    return;
  }

  try {
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=proxy,hosting,query`,
      { signal: AbortSignal.timeout(4_000) }
    );

    if (!res.ok) {
      logger.warn('ip-api.com returned non-OK status, allowing request.', { ip, status: res.status });
      return; // fail open
    }

    const json = (await res.json()) as IpApiResponse;

    if (json.proxy === true || json.hosting === true) {
      logger.warn('VPN/proxy detected, blocking request.', { ip, ...json });
      throw new HttpsError(
        'permission-denied',
        'Requests via VPN or proxy are not allowed. Disable it and try again.'
      );
    }
  } catch (err) {
    if (err instanceof HttpsError) throw err; // re-throw our own errors
    // External API failure — fail open so a network hiccup never blocks real users.
    logger.warn('IP check API unreachable, allowing request.', { ip, err: String(err) });
  }
}

// ─── Suspicious-activity flagging ─────────────────────────────────────────────

/**
 * Counts how many tasks the user has completed in the last hour.
 * If the count meets or exceeds SUSPICIOUS_THRESHOLD:
 *   - Sets `isFlagged: true` on the user document.
 *   - Writes/merges a record into the `flaggedUsers` admin collection.
 *
 * Admins can view `flaggedUsers` directly in the Firebase console or
 * in an admin dashboard that reads this collection.
 */
async function checkAndFlagUser(uid: string): Promise<void> {
  const windowStart = new Date(Date.now() - SUSPICIOUS_WINDOW_MS);

  const countSnap = await db
    .collection('users').doc(uid)
    .collection('completedTasks')
    .where('completedAt', '>=', windowStart)
    .count()
    .get();

  const count = countSnap.data().count;

  if (count < SUSPICIOUS_THRESHOLD) return;

  logger.warn('Flagging suspicious user.', { uid, completionsInLastHour: count });

  const reason = `${count} tasks completed within 1 hour (threshold: ${SUSPICIOUS_THRESHOLD})`;
  const now    = admin.firestore.FieldValue.serverTimestamp();

  const batch = db.batch();

  // Flag the user's own document so the client/admin can react.
  batch.update(db.collection('users').doc(uid), {
    isFlagged:  true,
    flaggedAt:  now,
    flagReason: reason,
  });

  // Write to the `flaggedUsers` admin collection — visible in Firebase console.
  batch.set(
    db.collection('flaggedUsers').doc(uid),
    { uid, flaggedAt: now, reason, taskCount: count },
    { merge: true } // merge so repeated triggers don't wipe prior history
  );

  await batch.commit();
}
