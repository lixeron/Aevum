import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { fonts } from "../themes";

// Boot sequence: LIXERON mark -> fiction disclaimer -> title.
// One warm-white ground; the ORIGINAL full-color mark sits directly on
// it. (The one-color "ink" experiment flattened the logo's internal
// shapes into a blob — reverted. If contrast on white ever bothers you,
// the real fix is an official light-ground logo variant, not a recolor.)
// Tap advances one stage at a time: first tap ends the logo early,
// second tap ends the disclaimer; nothing is yanked away mid-read.
export function SplashIntro({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState<0 | 1>(0);
  const op = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(10)).current;
  const seqRef = useRef<Animated.CompositeAnimation | null>(null);
  const advancingRef = useRef(false);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };

  // Fade the current stage out early, then advance — so a tap still
  // feels composed instead of a hard cut.
  const advance = () => {
    if (advancingRef.current || doneRef.current) return;
    advancingRef.current = true;
    seqRef.current?.stop();
    Animated.timing(op, { toValue: 0, duration: 260, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => {
      advancingRef.current = false;
      if (stage === 0) setStage(1);
      else finish();
    });
  };

  useEffect(() => {
    op.setValue(0);
    lift.setValue(10);
    const seq = Animated.sequence([
      Animated.parallel([
        Animated.timing(op, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(lift, { toValue: 0, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      // longer, calmer holds: the brand breathes, the disclaimer is readable
      Animated.delay(stage === 0 ? 1900 : 3200),
      Animated.timing(op, { toValue: 0, duration: 650, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
    ]);
    seqRef.current = seq;
    seq.start(({ finished }) => {
      if (!finished) return;
      if (stage === 0) setStage(1);
      else finish();
    });
    return () => seq.stop();
  }, [stage, op, lift]);

  return (
    <Pressable style={styles.root} onPress={advance}>
      {stage === 0 ? (
        <Animated.View style={{ opacity: op, transform: [{ translateY: lift }], alignItems: "center" }}>
          <Image source={require("../assets/lixeron.png")} style={styles.logo} resizeMode="contain" />
          <Text style={styles.presents}>PRESENTS</Text>
        </Animated.View>
      ) : (
        <Animated.View style={{ opacity: op, transform: [{ translateY: lift }], alignItems: "center", paddingHorizontal: 44 }}>
          <View style={styles.rule} />
          <Text style={styles.disclaimerTitle}>A Work of Fiction</Text>
          <View style={styles.rule} />
          <Text style={styles.disclaimer}>
            The people, choices, and consequences in Aevum are invented.
            {"\n\n"}Lives here go wrong in ways meant to be played, not followed.
          </Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FBF8F1", alignItems: "center", justifyContent: "center" },
  logo: { width: 290, height: 94 },
  presents: { color: "#A79B87", fontSize: 12, letterSpacing: 7, marginTop: 26, fontFamily: fonts.display },
  rule: { width: 46, height: 1.5, backgroundColor: "#C9B98F", marginVertical: 14 },
  disclaimerTitle: { color: "#3A3125", fontSize: 24, fontFamily: fonts.display, letterSpacing: 1.5 },
  disclaimer: { color: "#6F6353", fontSize: 16.5, lineHeight: 27, textAlign: "center", fontFamily: fonts.body, marginTop: 6 },
});
