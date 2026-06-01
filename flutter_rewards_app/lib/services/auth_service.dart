import 'package:firebase_auth/firebase_auth.dart';
import 'database_service.dart';

class AuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final DatabaseService _db = DatabaseService.instance;

  Stream<User?> get authStateChanges => _auth.authStateChanges();

  User? get currentUser => _auth.currentUser;

  /// Signs in an existing user with email and password.
  Future<UserCredential> signIn({
    required String email,
    required String password,
  }) async {
    return await _auth.signInWithEmailAndPassword(
      email: email.trim(),
      password: password.trim(),
    );
  }

  /// Registers a new user. Validates the referral code before creating
  /// the Firebase Auth account, then writes the Firestore user document.
  Future<UserCredential> register({
    required String email,
    required String password,
    required String referralCode,
  }) async {
    final trimmedCode = referralCode.trim().toUpperCase();

    final bool codeValid = await _db.isReferralCodeValid(trimmedCode);
    if (!codeValid) {
      throw FirebaseAuthException(
        code: 'invalid-referral-code',
        message: 'The referral code you entered is invalid or has already been used.',
      );
    }

    final credential = await _auth.createUserWithEmailAndPassword(
      email: email.trim(),
      password: password.trim(),
    );

    if (credential.user != null) {
      await _db.createUserDocument(
        uid: credential.user!.uid,
        email: email.trim(),
        referralCode: trimmedCode,
      );
    }

    return credential;
  }

  /// Signs the current user out.
  Future<void> signOut() async {
    await _auth.signOut();
  }
}
