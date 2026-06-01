import 'package:cloud_firestore/cloud_firestore.dart';

// ─── Architecture note ────────────────────────────────────────────────────────
// This service talks DIRECTLY to Firebase Cloud Firestore from the Flutter
// client. There is no custom backend server involved — zero Replit compute
// units are consumed by this app at runtime.
//
// Offline persistence is enabled below so Firestore caches data on the device.
// Cached reads are free and don't count against your Firebase quota, which
// keeps the app well within the Spark (free) plan for typical usage.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Models ───────────────────────────────────────────────────────────────────

/// Represents a single document from the `tasks` Firestore collection.
class TaskModel {
  final String id;
  final String title;
  final String description;
  final int points;
  final bool isActive;

  const TaskModel({
    required this.id,
    required this.title,
    required this.description,
    required this.points,
    this.isActive = true,
  });

  factory TaskModel.fromFirestore(DocumentSnapshot<Map<String, dynamic>> doc) {
    final data = doc.data() ?? {};
    return TaskModel(
      id: doc.id,
      title: data['title'] as String? ?? '',
      description: data['description'] as String? ?? '',
      points: (data['points'] as num?)?.toInt() ?? 0,
      isActive: data['isActive'] as bool? ?? true,
    );
  }
}

/// Represents a single document from the `users` Firestore collection.
class UserModel {
  final String uid;
  final String email;
  final int points;
  final String referralCode;
  final DateTime createdAt;

  const UserModel({
    required this.uid,
    required this.email,
    required this.points,
    required this.referralCode,
    required this.createdAt,
  });

  factory UserModel.fromFirestore(DocumentSnapshot<Map<String, dynamic>> doc) {
    final data = doc.data() ?? {};
    return UserModel(
      uid: doc.id,
      email: data['email'] as String? ?? '',
      points: (data['points'] as num?)?.toInt() ?? 0,
      referralCode: data['referralCode'] as String? ?? '',
      createdAt: (data['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),
    );
  }
}

// ─── Service ──────────────────────────────────────────────────────────────────

/// Client-side only. All reads and writes go directly to Firebase Firestore.
/// No HTTP calls are made to any custom server.
class DatabaseService {
  DatabaseService._() {
    _configureFirestore();
  }

  /// Singleton so Firestore settings are applied exactly once per app session.
  static final DatabaseService instance = DatabaseService._();

  late final FirebaseFirestore _firestore;

  /// Configures Firestore with offline persistence (disk cache).
  ///
  /// Offline persistence means:
  /// - Data is cached on-device after the first fetch.
  /// - Subsequent reads (even offline) use the cache — FREE, no quota hit.
  /// - Writes made offline are queued and synced when connectivity returns.
  void _configureFirestore() {
    _firestore = FirebaseFirestore.instance;

    _firestore.settings = const Settings(
      persistenceEnabled: true,       // Enables SQLite-backed local cache
      cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
    );
  }

  // ─── Collection references ─────────────────────────────────────────────────

  CollectionReference<Map<String, dynamic>> get _usersRef =>
      _firestore.collection('users');

  CollectionReference<Map<String, dynamic>> get _referralCodesRef =>
      _firestore.collection('referralCodes');

  CollectionReference<Map<String, dynamic>> get _tasksRef =>
      _firestore.collection('tasks');

  // ─── User document ─────────────────────────────────────────────────────────

  /// Writes a new user document to Firestore on registration.
  /// Keyed by Firebase Auth UID so lookups are O(1) — no queries needed.
  ///
  /// Document shape written to `users/{uid}`:
  /// ```
  /// {
  ///   "email":        "user@example.com",
  ///   "points":       0,
  ///   "referralCode": "WELCOME2024",
  ///   "createdAt":    <ServerTimestamp>
  /// }
  /// ```
  Future<void> createUserDocument({
    required String uid,
    required String email,
    required String referralCode,
  }) async {
    // Use a batch so both writes succeed or fail together atomically.
    final batch = _firestore.batch();

    batch.set(_usersRef.doc(uid), {
      'email': email,
      'points': 0,
      'referralCode': referralCode,
      'createdAt': FieldValue.serverTimestamp(),
    });

    // Mark the referral code as consumed so it cannot be reused.
    batch.update(_referralCodesRef.doc(referralCode), {
      'usedBy': uid,
      'usedAt': FieldValue.serverTimestamp(),
    });

    await batch.commit();
  }

  /// Real-time stream of the signed-in user's document.
  /// Cached locally — subsequent emissions after the first are free reads.
  Stream<UserModel?> streamUserDocument(String uid) {
    return _usersRef.doc(uid).snapshots().map((doc) {
      if (!doc.exists) return null;
      return UserModel.fromFirestore(doc);
    });
  }

  // ─── Referral codes ────────────────────────────────────────────────────────

  /// Returns `true` only when the code exists in `referralCodes/{code}`,
  /// has `"active": true`, and has NOT yet been used (no `usedBy` field).
  ///
  /// How to create codes (Firebase console → Firestore → referralCodes):
  ///   referralCodes/WELCOME2024  →  { "active": true }
  ///   referralCodes/LAUNCH50     →  { "active": true }
  Future<bool> isReferralCodeValid(String code) async {
    final doc = await _referralCodesRef.doc(code).get();
    if (!doc.exists) return false;

    final data = doc.data()!;
    final bool isActive = data['active'] as bool? ?? false;
    final bool isUsed = data.containsKey('usedBy');

    return isActive && !isUsed;
  }

  // ─── Tasks ─────────────────────────────────────────────────────────────────

  /// Real-time stream of all active tasks, newest first.
  ///
  /// After the first network fetch the results are served from the on-device
  /// cache, so subsequent app opens load instantly without a network round-trip.
  ///
  /// Manage tasks from the Firebase console — no backend or admin app needed.
  /// Add a document to `tasks/` with this shape:
  /// ```
  /// {
  ///   "title":       "Watch an ad",
  ///   "description": "Watch a 30-second video to earn points.",
  ///   "points":      10,
  ///   "isActive":    true,
  ///   "createdAt":   <Timestamp>   ← set via Firebase console "timestamp" type
  /// }
  /// ```
  /// To hide a task without deleting it, set `"isActive": false`.
  Stream<List<TaskModel>> streamTasks() {
    return _tasksRef
        .where('isActive', isEqualTo: true)
        .orderBy('createdAt', descending: true)
        .snapshots()
        .map((snapshot) => snapshot.docs.map(TaskModel.fromFirestore).toList());
  }

  // ─── Points ────────────────────────────────────────────────────────────────

  /// Atomically increments a user's points using a Firestore FieldValue,
  /// which is safe even if two claims happen simultaneously.
  Future<void> addPoints({
    required String uid,
    required int amount,
  }) async {
    await _usersRef.doc(uid).update({
      'points': FieldValue.increment(amount),
    });
  }
}
