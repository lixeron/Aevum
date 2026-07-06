import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Theme, fonts, useSettings, useTheme } from "../themes";

// The breath between title and game: the tree pulses once or twice
// while the world loads (today that's theatre; once real assets and
// saves need preloading, the work happens under this screen).
export function LoadingInterstitial({ onDone, minMs = 1500 }: { onDone: () => void; minMs?: number }) {
  const t = useTheme();
  const { themeName } = useSettings();
  const dark = themeName === "dark";
  const st = useMemo(() => makeStyles(t, dark), [t, dark]);

  // No pulse — pulsing read as "thumping". The tree just keeps its idle
  // sway from the title, so the loading beat feels like the same world.
  const sway = useRef(new Animated.Value(0)).current;
  const op = useRef(new Animated.Value(0)).current;
  const [dots, setDots] = useState(0);

  useEffect(() => {
    Animated.timing(op, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(sway, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    const dotTimer = setInterval(() => setDots((d) => (d + 1) % 4), 380);
    const done = setTimeout(() => {
      Animated.timing(op, { toValue: 0, duration: 320, useNativeDriver: true }).start(() => onDone());
    }, minMs);
    return () => { loop.stop(); clearInterval(dotTimer); clearTimeout(done); };
  }, []);

  const rotate = sway.interpolate({ inputRange: [0, 1], outputRange: ["-1deg", "1deg"] });
  const sky = dark ? (["#0A0F1E", "#131B32"] as const) : themeName === "sage" ? (["#EEF0E4", "#DDE3CA"] as const) : (["#FDFAF1", "#F5EAD2"] as const);

  return (
    <Animated.View style={[st.root, { opacity: op }]}>
      <LinearGradient colors={sky} style={StyleSheet.absoluteFill} />
      <Text style={st.word}>AEVUM</Text>
      <Animated.Image
        source={require("../assets/tree.png")}
        resizeMode="contain"
        style={[st.tree, { transform: [{ rotate }] }]}
      />
      <Text style={st.label}>A life begins{".".repeat(dots)}</Text>
    </Animated.View>
  );
}

const makeStyles = (t: Theme, dark: boolean) =>
  StyleSheet.create({
    root: { flex: 1, alignItems: "center", justifyContent: "center" },
    word: { color: dark ? "#EDE4CC" : "#3A3125", fontSize: 26, fontFamily: fonts.displayBlack, letterSpacing: 8, marginLeft: 8, marginBottom: 26 },
    tree: { width: 190, height: 190, opacity: dark ? 0.92 : 1 },
    label: { marginTop: 20, color: dark ? "#C6CFE8" : t.sub, fontSize: 17, fontFamily: fonts.bodyMedium, letterSpacing: 0.5, minWidth: 130 },
  });
