# A ScrollView scrolls to a focused TextInput whose revealOnFocusHint is false

React Native 0.90.0-nightly-20261128-32260ddbe, from the [React Native reproducer template](https://github.com/react-native-community/reproducer-react-native). `App.tsx` renders a ScrollView whose content is a 5000-point spacer above a `TextInput`. A second after it mounts, the app calls `RevealHint.preferNotToReveal` (`ReproducerApp/android/app/src/main/java/com/reproducerapp/RevealHintModule.kt`), which calls `View.setRevealOnFocusHint(false)` on the TextInput's view, then focuses the TextInput with `focus()`, and a second and a half later shows the ScrollView's offset before and after the focus.

`setRevealOnFocusHint(false)` asks the view's ancestors not to bring it into view when it takes the focus, and Android's `ScrollView` reads it before scrolling to a focused child (https://developer.android.com/reference/android/view/View#setRevealOnFocusHint(boolean)), so the ScrollView should stay at its top.

## Steps

By hand, on an Android 8.0 or later device:

1. Build and install the release APK: `cd ReproducerApp && yarn install && cd android && ./gradlew assembleRelease && adb install -r app/build/outputs/apk/release/app-release.apk`.
2. Open the app. The ScrollView scrolls down to the TextInput as it takes the focus, and the line at the top reads `scrolled to 0; revealOnFocusHint false; focused; scrolled to` the offset it reached.

Scripted: `./reproduce.sh`, with one Android device attached (`ANDROID_SERIAL` picks one of several) and node, yarn and a JDK installed, builds and installs the app and reads the line the app shows. It exits 1 while the ScrollView leaves 0 when the TextInput takes the focus, 0 once it stays at 0, and 2 when a step fails.
