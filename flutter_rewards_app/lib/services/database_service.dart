import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:cloud_functions/cloud_functions.dart';

// ─── Architecture note ────────────────────────────────────────────────────────
// Point-awarding is 100% server-side. The Flutter client NEVER writes to the
// `points` field directly. Instead it calls the `claimTask` Cloud Function,
// which validates auth, detects VPNs, checks duplicates, and writes atomically.
//
// Firestore rules enforce this: the `users/{uid}.points` field is write-denied
// for all client requests.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Models ───────────────────────────────────────────────────────────────────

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

class UserModel {
  final String uid;
  final String email;
  final int points;
  final String referralCode;
  final bool isFlagged;
  final DateTime createdAt;

  const UserModel({
    required this.uid,
    required this.email,
    required this.points,
    required this.referralCode,
    required this.isFlagged,
    required this.createdAt,
  });

  factory UserModel.fromFirestore(DocumentSnapshot<Map<String, dynamic>> doc) {
    final data = doc.data() ?? {};
    return UserModel(
      uid: doc.id,
      email: data['email'] as String? ?? '',
      points: (data['points'] as num?)?.toInt() ?? 0,
      referralCode: data['referralCode'] as String? ?? '',
      isFlagged: data['isFlagged'] as bool? ?? false,
      createdAt: (data['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),
    );
  }
}

// ─── Claim result ─────────────────────────────────────────────────────────────

/// Returned by [DatabaseService.claimTask].
sealed class ClaimResult {}

class ClaimSuccess extends ClaimResult {
  final int pointsEarned;
  ClaimSuccess(this.pointsEarned);
}

class ClaimFailure extends ClaimResult {
  final String message;
  ClaimFailure(this.message);
}

class ClaimAlreadyClaimed extends ClaimResult {}

// ─── Service ──────────────────────────────────────────────────────────────────

class DatabaseService {
  DatabaseService._() {
    _firestore = FirebaseFirestore.instance
      ..settings = const Settings(
        persistenceEnabled: true,
        cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
      );
    _functions = FirebaseFunctions.instance;
  }

  static final DatabaseService instance = DatabaseService._();

  late final FirebaseFirestore _firestore;
  late final FirebaseFunctions _functions;

  // ─── Collection helpers ──────────────────────────────────────────────────

  CollectionReference<Map<String, dynamic>> get _usersRef =>
      _firestore.collection('users');

  CollectionReference<Map<String, dynamic>> get _referralCodesRef =>
      _firestore.collection('referralCodes');

  CollectionReference<Map<String, dynamic>> get _tasksRef =>
      _firestore.collection('tasks');

  // ─── User document ───────────────────────────────────────────────────────

  /// Creates the user doc on registration. Uses a batch so the referral code
  /// is marked used atomically with the user document creation.
  Future<void> createUserDocument({
    required String uid,
    required String email,
    required String referralCode,
  }) async {
    final batch = _firestore.batch();

    batch.set(_usersRef.doc(uid), {
      'email': email,
      'points': 0,
      'referralCode': referralCode,
      'isFlagged': false,
      'createdAt': FieldValue.serverTimestamp(),
    });

    batch.update(_referralCodesRef.doc(referralCode), {
      'usedBy': uid,
      'usedAt': FieldValue.serverTimestamp(),
    });

    await batch.commit();
  }

  /// Real-time stream of the signed-in user's document.
  Stream<UserModel?> streamUserDocument(String uid) {
    return _usersRef.doc(uid).snapshots().map((doc) {
      if (!doc.exists) return null;
      return UserModel.fromFirestore(doc);
    });
  }

  // ─── Referral codes ──────────────────────────────────────────────────────

  Future<bool> isReferralCodeValid(String code) async {
    final doc = await _referralCodesRef.doc(code).get();
    if (!doc.exists) return false;
    final data = doc.data()!;
    return (data['active'] as bool? ?? false) && !data.containsKey('usedBy');
  }

  // ─── Tasks ───────────────────────────────────────────────────────────────

  /// Real-time stream of all active tasks, newest first.
  Stream<List<TaskModel>> streamTasks() {
    return _tasksRef
        .where('isActive', isEqualTo: true)
        .orderBy('createdAt', descending: true)
        .snapshots()
        .map((s) => s.docs.map(TaskModel.fromFirestore).toList());
  }

  /// Real-time stream of task IDs the user has already completed.
  /// Used by the UI to disable the "Claim" button on completed tasks.
  Stream<Set<String>> streamCompletedTaskIds(String uid) {
    return _usersRef
        .doc(uid)
        .collection('completedTasks')
        .snapshots()
        .map((s) => s.docs.map((d) => d.id).toSet());
  }

  // ─── Task claiming (server-side) ─────────────────────────────────────────

  /// Calls the `claimTask` Cloud Function.
  ///
  /// All security logic lives in the function:
  ///   • VPN / proxy detection
  ///   • Duplicate-claim prevention
  ///   • Atomic point increment
  ///   • Suspicious-activity flagging
  ///
  /// Returns a [ClaimResult] — the caller should handle each subtype.
  Future<ClaimResult> claimTask(String taskId) async {
    try {
      final callable = _functions.httpsCallable('claimTask');
      final result   = await callable.call<Map>({'taskId': taskId});
      final points   = (result.data['pointsEarned'] as num?)?.toInt() ?? 0;
      return ClaimSuccess(points);
    } on FirebaseFunctionsException catch (e) {
      if (e.code == 'already-exists') return ClaimAlreadyClaimed();
      return ClaimFailure(_friendlyFunctionError(e.code, e.message));
    } catch (_) {
      return ClaimFailure('Something went wrong. Please try again.');
    }
  }

  String _friendlyFunctionError(String code, String? message) {
    switch (code) {
      case 'unauthenticated':
        return 'Sign in to claim tasks.';
      case 'not-found':
        return 'This task no longer exists.';
      case 'failed-precondition':
        return 'This task is no longer active.';
      case 'permission-denied':
        return message ?? 'VPN or proxy detected. Disable it and try again.';
      case 'resource-exhausted':
        return 'Too many requests. Please wait a moment.';
      default:
        return message ?? 'Failed to claim task. Please try again.';
    }
  }
}
