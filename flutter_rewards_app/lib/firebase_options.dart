// GENERATED FILE — DO NOT EDIT MANUALLY
//
// ┌─────────────────────────────────────────────────────────────────────┐
// │  HOW TO GENERATE THIS FILE (required before first `flutter run`)    │
// │                                                                     │
// │  Step 1 — Install the FlutterFire CLI (one-time):                  │
// │    dart pub global activate flutterfire_cli                         │
// │                                                                     │
// │  Step 2 — From your Flutter project root, run:                     │
// │    flutterfire configure                                            │
// │                                                                     │
// │    Pick your Firebase project and target platforms (Android/iOS).   │
// │    The CLI rewrites this file automatically with your real keys.    │
// │                                                                     │
// │  Step 3 — Then run:                                                 │
// │    flutter pub get                                                  │
// │    flutter run                                                      │
// │                                                                     │
// │  Add this file to .gitignore — it contains platform API keys.      │
// └─────────────────────────────────────────────────────────────────────┘
//
// After running `flutterfire configure`, this file will look like:
//
// import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
// import 'package:flutter/foundation.dart'
//     show defaultTargetPlatform, kIsWeb, TargetPlatform;
//
// class DefaultFirebaseOptions {
//   static FirebaseOptions get currentPlatform {
//     if (kIsWeb) return web;
//     switch (defaultTargetPlatform) {
//       case TargetPlatform.android: return android;
//       case TargetPlatform.iOS:     return ios;
//       default: throw UnsupportedError('Unsupported platform');
//     }
//   }
//
//   static const FirebaseOptions android = FirebaseOptions(
//     apiKey:            'YOUR_ANDROID_API_KEY',
//     appId:             '1:000000000000:android:xxxxxxxxxxxxxxxx',
//     messagingSenderId: '000000000000',
//     projectId:         'your-project-id',
//     storageBucket:     'your-project-id.appspot.com',
//   );
//
//   static const FirebaseOptions ios = FirebaseOptions(
//     apiKey:            'YOUR_IOS_API_KEY',
//     appId:             '1:000000000000:ios:xxxxxxxxxxxxxxxx',
//     messagingSenderId: '000000000000',
//     projectId:         'your-project-id',
//     storageBucket:     'your-project-id.appspot.com',
//     iosClientId:       'YOUR_IOS_CLIENT_ID',
//     iosBundleId:       'com.example.rewardsTasks',
//   );
// }

import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart'
    show defaultTargetPlatform, kIsWeb, TargetPlatform;

/// Placeholder — replace by running: flutterfire configure
class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    // ignore: dead_code
    if (kIsWeb) return _stub('web');
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return _stub('android');
      case TargetPlatform.iOS:
        return _stub('ios');
      default:
        throw UnsupportedError(
          'DefaultFirebaseOptions is a stub. '
          'Run `flutterfire configure` to generate the real file.',
        );
    }
  }

  static FirebaseOptions _stub(String platform) {
    throw UnimplementedError(
      'firebase_options.dart is a stub for $platform.\n'
      'Run `flutterfire configure` to generate your real firebase_options.dart.',
    );
  }
}
