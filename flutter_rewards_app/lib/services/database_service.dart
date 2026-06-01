import 'package:cloud_firestore/cloud_firestore.dart';

/// A strongly-typed model for a task document from Firestore.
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

  factory TaskModel.fromFirestore(DocumentSnapshot doc) {
    final data = doc.data() as Map<String, dynamic>;
    return TaskModel(
      id: doc.id,
      title: data['title'] as String? ?? '',
      description: data['description'] as String? ?? '',
      points: (data['points'] as num?)?.toInt() ?? 0,
      isActive: data['isActive'] as bool? ?? true,
    );
  }
}

/// A strongly-typed model for a user document from Firestore.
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

  factory UserModel.fromFirestore(DocumentSnapshot doc) {
    final data = doc.data() as Map<String, dynamic>;
    return UserModel(
      uid: doc.id,
      email: data['email'] as String? ?? '',
      points: (data['points'] as num?)?.toInt() ?? 0,
      referralCode: data['referralCode'] as String? ?? '',
      createdAt: (data['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),
    );
  }
}

class DatabaseService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  // ─── Collection references ────────────────────────────────────────────────

  CollectionReference get _usersRef => _firestore.collection('users');
  CollectionReference get _referralCodesRef =>
      _firestore.collection('referralCodes');
  CollectionReference get _tasksRef => _firestore.collection('tasks');

  // ─── User document ────────────────────────────────────────────────────────

  /// Creates a new user document in Firestore upon registration.
  /// The document is keyed by the Firebase Auth UID for easy lookup.
  Future<void> createUserDocument({
    required String uid,
    required String email,
    required String referralCode,
  }) async {
    await _usersRef.doc(uid).set({
      'email': email,
      'points': 0,
      'referralCode': referralCode,
      'createdAt': FieldValue.serverTimestamp(),
    });

    // Mark the referral code as used so it cannot be reused.
    await _referralCodesRef.doc(referralCode).update({
      'usedBy': uid,
      'usedAt': FieldValue.serverTimestamp(),
    });
  }

  /// Returns a real-time stream of the current user's Firestore document.
  Stream<UserModel?> streamUserDocument(String uid) {
    return _usersRef.doc(uid).snapshots().map((doc) {
      if (!doc.exists) return null;
      return UserModel.fromFirestore(doc);
    });
  }

  // ─── Referral codes ───────────────────────────────────────────────────────

  /// Checks that a referral code document exists and has not been used yet.
  ///
  /// Admin users should create referral code documents in the `referralCodes`
  /// collection with the structure:
  ///   { "active": true }   (no `usedBy` field yet)
  ///
  /// Example (from Firebase console):
  ///   referralCodes / WELCOME2024 → { "active": true }
  Future<bool> isReferralCodeValid(String code) async {
    final doc = await _referralCodesRef.doc(code).get();
    if (!doc.exists) return false;
    final data = doc.data() as Map<String, dynamic>;
    final bool isActive = data['active'] as bool? ?? false;
    final bool isUsed = data.containsKey('usedBy');
    return isActive && !isUsed;
  }

  // ─── Tasks ────────────────────────────────────────────────────────────────

  /// Returns a real-time stream of active tasks from the `tasks` collection,
  /// ordered by creation date descending.
  ///
  /// To manage tasks, use the Firebase console to add documents to the
  /// `tasks` collection with the structure:
  ///   {
  ///     "title":       "Watch an ad",
  ///     "description": "Watch a 30-second video to earn points.",
  ///     "points":      10,
  ///     "isActive":    true,
  ///     "createdAt":   <Timestamp>
  ///   }
  Stream<List<TaskModel>> streamTasks() {
    return _tasksRef
        .where('isActive', isEqualTo: true)
        .orderBy('createdAt', descending: true)
        .snapshots()
        .map((snapshot) =>
            snapshot.docs.map(TaskModel.fromFirestore).toList());
  }

  // ─── Points ───────────────────────────────────────────────────────────────

  /// Atomically increments a user's points balance.
  Future<void> addPoints({
    required String uid,
    required int amount,
  }) async {
    await _usersRef.doc(uid).update({
      'points': FieldValue.increment(amount),
    });
  }
}
