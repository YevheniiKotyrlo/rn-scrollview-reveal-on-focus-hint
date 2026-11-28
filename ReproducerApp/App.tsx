import { useEffect, useRef, useState } from 'react';
import {
  NativeModules,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

// android/app/src/main/java/com/reproducerapp/RevealHintModule.kt
const { RevealHint } = NativeModules as {
  readonly RevealHint: {
    readonly preferNotToReveal: (nativeId: string) => Promise<boolean>;
  };
};

const hintedInput = 'hinted-input';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <HintedInput />
    </SafeAreaProvider>
  );
}

function HintedInput() {
  const safeAreaInsets = useSafeAreaInsets();
  const input = useRef<TextInput>(null);
  const offset = useRef(0);
  const focused = useRef(false);
  const [reading, setReading] = useState('measuring');

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(
      setTimeout(() => {
        const before = Math.round(offset.current);
        RevealHint.preferNotToReveal(hintedInput).then(
          (hint) => {
            if (cancelled) {
              return;
            }
            input.current?.focus();
            timers.push(
              setTimeout(
                () =>
                  setReading(
                    `scrolled to ${before}; revealOnFocusHint ${hint}; ${focused.current ? 'focused' : 'not focused'}; scrolled to ${Math.round(offset.current)}`,
                  ),
                1500,
              ),
            );
          },
          (error: Error) => setReading(`scrolled to ${before}; ${error.message}`),
        );
      }, 1000),
    );
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <View style={[styles.screen, { paddingTop: safeAreaInsets.top }]}>
      <Text accessible accessibilityLabel={reading} style={styles.reading}>
        {reading}
      </Text>
      <ScrollView
        style={styles.scrollView}
        scrollEventThrottle={16}
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.y;
        }}
      >
        <View style={styles.spacer} />
        <TextInput
          ref={input}
          nativeID={hintedInput}
          placeholder="revealOnFocusHint false"
          style={styles.input}
          onFocus={() => {
            focused.current = true;
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  reading: {
    padding: 16,
    fontSize: 14,
    color: '#1f2328',
  },
  scrollView: {
    flex: 1,
  },
  spacer: {
    height: 5000,
    backgroundColor: '#ddf4ff',
  },
  input: {
    height: 48,
    margin: 16,
    borderWidth: 1,
    borderColor: '#57606a',
  },
});

export default App;
