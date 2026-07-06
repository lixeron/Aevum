import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Dimensions, Easing, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Theme, fonts, radius, shadow, space, useSettings, useTheme } from "../themes";
import { PressBtn } from "./ui";
import { SettingsOverlay } from "./SettingsOverlay";
import { TrophiesSheet } from "./TrophiesSheet";
import { CreditsOverlay } from "./CreditsOverlay";
import { sfxBirth, sfxRustle } from "../game/sound";

const { width: SW, height: SH } = Dimensions.get("window");
const VERSION = "v0.4.4";

const GRASS_IMAGES = [
  require("../assets/grass1.png"),
  require("../assets/grass2.png"),
  require("../assets/grass3.png"),
];

// ============================================================
// The front door. Each theme is a scene, not a retint:
//   Normal Light — warm dawn, sun haze on the horizon, motes rising
//   Warm Sage    — overcast meadow, drifting clouds, leaves on the wind
//   Starry Dark  — navy night, breathing stars, sparkles, a low moon
// The dynasty tree anchors the scene — and answers a touch.
// ============================================================

function sceneOf(t: Theme, name: string) {
  if (name === "dark")
    return {
      sky: ["#0A0F1E", "#111A31", "#1B2545"] as const,
      hillColors: ["#122014", "#0A130C"] as const,
      hillColorsBack: ["#182A1A", "#0E1910"] as const,
      grassColors: ["#122014", "#0A130C", "#213924"] as const,
      particle: "#DCE6FF",
      mode: "stars" as const
    };
  if (name === "sage")
    return {
      sky: ["#F0F2E4", "#E2E7CC", "#CFDAB6"] as const,
      hillColors: ["#899A6E", "#6C7A53"] as const,
      hillColorsBack: ["#9BAF7C", "#7C8C5F"] as const,
      grassColors: ["#899A6E", "#6C7A53", "#A8BB8A"] as const,
      particle: "#7C8F6D",
      mode: "leaves" as const
    };
  return {
    sky: ["#FDFAF1", "#F7EBD1", "#EFDDB8"] as const,
    hillColors: ["#799F67", "#5B7A4E"] as const,
    hillColorsBack: ["#8BB579", "#6A8C5B"] as const,
    grassColors: ["#799F67", "#5B7A4E", "#9AC288"] as const,
    particle: "#C9A25A",
    mode: "motes" as const
  };
}

// ---- Night sky: dot stars, four-point sparkles, a low moon ----
function NightSky({ color }: { color: string }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 22 }, (_, idx) => ({
        x: Math.random() * SW,
        y: Math.random() * SH * 0.52,
        r: 0.8 + Math.random() * 1.7,
        dur: 1800 + Math.random() * 3200,
        delay: Math.random() * 2400,
        sparkle: idx < 3, // exactly three sparkles, placed like the dots
      })),
    []
  );
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {stars.map((s, i) => (s.sparkle ? <Sparkle key={i} {...s} color={color} /> : <Twinkle key={i} {...s} color={color} />))}
    </View>
  );
}



function Twinkle({ x, y, r, dur, delay, color }: any) {
  const op = useRef(new Animated.Value(0.2)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(op, { toValue: 0.95, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(op, { toValue: 0.2, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        backgroundColor: color,
        opacity: op,
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.85,
        shadowRadius: r * 1.5,
        elevation: 2,
      }}
    />
  );
}

// Four-point sparkle: tapered concave star with baked glow (star4.png),
// breathing in scale + opacity. Rare by design — two or three per sky.
function Sparkle({ x, y, r, dur, delay }: any) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const size = 10 + r * 5;
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.85] });
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.05] });
  return (
    <Animated.Image
      source={require("../assets/star4.png")}
      style={{ position: "absolute", left: x, top: y, width: size, height: size, tintColor: "#E8EDFC", opacity, transform: [{ scale }] }}
    />
  );
}

// ---- Rising motes (light theme) ----
function Motes({ color }: { color: string }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 12 }, () => ({
        x: Math.random() * SW,
        size: 3 + Math.random() * 3,
        dur: 10000 + Math.random() * 9000,
        delay: Math.random() * 9000,
        sway: 18 + Math.random() * 34,
      })),
    []
  );
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {bits.map((b, i) => (
        <Mote key={i} {...b} color={color} />
      ))}
    </View>
  );
}
function Mote({ x, size, dur, delay, sway, color }: any) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [SH * 0.9, -40] });
  const translateX = t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, sway, 0, -sway, 0] });
  const opacity = t.interpolate({ inputRange: [0, 0.08, 0.85, 1], outputRange: [0, 0.75, 0.5, 0] });
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: x,
        top: 0,
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: color,
        opacity,
        transform: [{ translateY }, { translateX }],
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.65,
        shadowRadius: size * 1.2,
        elevation: 1,
      }}
    />
  );
}

// ---- Falling leaves with flutter physics (sage theme + tree bursts) ----
// Real leaves don't spin — they rock. Rotation oscillates around a base
// tilt while the leaf slips sideways in sympathy, like a pendulum.
function FlutterLeaf({ x, size, dur, delay, startY = -40, endY = SH * 0.95, once = false, onDone }: any) {
  const { themeName } = useSettings();
  const leafSource =
    themeName === "dark" ? require("../assets/leaf_blue.png") :
    themeName === "sage" ? require("../assets/leaf_sage.png") :
    require("../assets/leaf_gold.png");

  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]);
    const loop = once ? anim : Animated.loop(anim);
    loop.start(once ? () => onDone?.() : undefined);
    return () => loop.stop();
  }, []);
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [startY, endY] });
  const translateX = t.interpolate({
    inputRange: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1],
    outputRange: [0, 26, 6, -24, -4, 24, 2, -12],
  });
  const rotate = t.interpolate({
    inputRange: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1],
    outputRange: ["18deg", "62deg", "30deg", "-38deg", "-8deg", "55deg", "20deg", "-25deg"],
  });
  const opacity = t.interpolate({ inputRange: [0, 0.06, 0.85, 1], outputRange: [0, 0.85, 0.7, 0] });
  return (
    <Animated.Image
      source={leafSource}
      style={{ position: "absolute", left: x, top: 0, width: size, height: size, opacity, transform: [{ translateY }, { translateX }, { rotate }] }}
    />
  );
}

function Leaves() {
  const bits = useMemo(
    () =>
      Array.from({ length: 7 }, () => ({
        x: Math.random() * SW,
        size: 14 + Math.random() * 9,
        dur: 9500 + Math.random() * 8000,
        delay: Math.random() * 9000,
      })),
    []
  );
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {bits.map((b, i) => (
        <FlutterLeaf key={i} {...b} />
      ))}
    </View>
  );
}

// ---- Drifting clouds (sage theme) ----
function Clouds() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Cloud y={SH * 0.10} scale={1} dur={64000} startLeft={-0.5} opacity={0.5} />
      <Cloud y={SH * 0.22} scale={0.65} dur={88000} startLeft={-0.9} opacity={0.35} />
    </View>
  );
}
function Cloud({ y, scale, dur, startLeft, opacity }: any) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const w = 200 * scale;
  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [SW * startLeft, SW + w] });
  return (
    <Animated.Image
      source={require("../assets/cloud.png")}
      style={{ position: "absolute", top: y, left: 0, width: w, height: w / 2, opacity, tintColor: "#FFFFFF", transform: [{ translateX }] }}
    />
  );
}

// ---- Screen -------------------------------------------------
export function TitleScreen({ onBegin }: { onBegin: () => void }) {
  const t = useTheme();
  const { themeName } = useSettings();
  const scene = sceneOf(t, themeName);
  const dark = themeName === "dark";
  const insets = useSafeAreaInsets();
  const st = useMemo(() => makeStyles(t, dark), [t, dark]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [trophiesOpen, setTrophiesOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; x: number; size: number; dur: number }[]>([]);
  const burstId = useRef(0);

  const [copied, setCopied] = useState(false);
  const copyUid = () => {
    try {
      const { Clipboard } = require("react-native");
      if (Clipboard && typeof Clipboard.setString === "function") {
        Clipboard.setString("40E2-8F9A-117C");
      }
    } catch (e) {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Gentle canopy idle sway animation
  const idle = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(idle, { toValue: 1, duration: 3600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(idle, { toValue: -1, duration: 3600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [idle]);
  const idleRot = idle.interpolate({
    inputRange: [-1, 1],
    outputRange: ["-0.7deg", "0.7deg"],
  });

  // Four independent wind oscillators for complex, unsynchronized grass swaying
  const w1 = useRef(new Animated.Value(0)).current;
  const w2 = useRef(new Animated.Value(0)).current;
  const w3 = useRef(new Animated.Value(0)).current;
  const w4 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const play = (val: Animated.Value, dur: number, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(val, { toValue: -1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])
      ).start();
    };
    play(w1, 2100, 0);
    play(w2, 2500, 300);
    play(w3, 1800, 150);
    play(w4, 2900, 450);
  }, []);

  // Generate unique properties for background and foreground grass blades
  const grassBlades = useMemo(() => {
    const hillRadius = SW * 0.95;
    const startX = -SW * 0.42;
    const endX = SW * 0.42;

    const generateLayer = (count: number, isFore: boolean) => {
      const blades = [];
      const step = (endX - startX) / (count - 1);
      for (let i = 0; i < count; i++) {
        // Jitter x slightly to make placement look organic and clumps natural
        const x = startX + i * step + (Math.random() - 0.5) * 8;
        const y = Math.sqrt(hillRadius * hillRadius - x * x);
        
        const width = isFore ? (16 + Math.random() * 8) : (12 + Math.random() * 6);
        const height = isFore ? (16 + Math.random() * 8) : (12 + Math.random() * 6);
        const initialTilt = (Math.random() - 0.5) * 16 + (isFore ? 0 : 3);
        const colorIndex = Math.floor(Math.random() * 3);
        const imageIndex = Math.floor(Math.random() * 3);
        
        blades.push({
          x: SW * 0.5 + x - width / 2,
          bottom: -SH * 0.12 + y + (isFore ? -4 : -6),
          width,
          height,
          initialTilt,
          colorIndex,
          imageIndex,
          group: (i + (isFore ? 1 : 0)) % 4,
        });
      }
      return blades;
    };

    return {
      back: generateLayer(12, false),
      fore: generateLayer(16, true),
    };
  }, []);



  // Touch the tree: a rustle, a shiver, and a few leaves let go.
  const kick = useRef(new Animated.Value(0)).current;
  const rustle = () => {
    if (leaving) return;
    sfxRustle();
    kick.setValue(0);
    
    // A rapid back-and-forth decay sequence (shiver) pivoting at the roots
    Animated.sequence([
      Animated.timing(kick, { toValue: 1.0, duration: 50, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(kick, { toValue: -0.7, duration: 60, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(kick, { toValue: 0.5, duration: 70, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(kick, { toValue: -0.3, duration: 80, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(kick, { toValue: 0.15, duration: 90, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.spring(kick, { toValue: 0, useNativeDriver: true, speed: 20, bounciness: 0 }),
    ]).start();

    const drop = Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => ({
      id: burstId.current++,
      x: SW * 0.5 + (Math.random() - 0.5) * SW * 0.6,
      size: 13 + Math.random() * 8,
      dur: 2600 + Math.random() * 1400,
    }));
    setBursts((b) => [...b, ...drop]);
  };
  const kickDeg = kick.interpolate({ inputRange: [-1, 1], outputRange: ["-1.8deg", "1.8deg"] });
  const shiverScaleX = kick.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.985, 1, 0.985] });
  const shiverScaleY = kick.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.015, 1, 1.015] });

  // Birth handoff: chrome fades, camera pushes into the tree, scene yields.
  const chrome = useRef(new Animated.Value(1)).current;
  const zoom = useRef(new Animated.Value(1)).current;
  const sceneOp = useRef(new Animated.Value(1)).current;
  const birth = () => {
    if (leaving) return;
    setLeaving(true);
    sfxBirth();
    Animated.sequence([
      Animated.parallel([
        Animated.timing(chrome, { toValue: 0, duration: 420, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(zoom, { toValue: 1.12, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.timing(sceneOp, { toValue: 0, duration: 380, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
    ]).start(() => onBegin());
  };

  return (
    <Animated.View style={[st.root, { opacity: sceneOp }]}>
      <LinearGradient colors={scene.sky} style={StyleSheet.absoluteFill} />
      {scene.mode === "stars" && <NightSky color={scene.particle} />}
      {scene.mode === "motes" && (
        <>
          {/* dawn haze pooling behind the tree */}
          <Image source={require("../assets/glow.png")} style={st.sunGlow} />
          <Motes color={scene.particle} />
        </>
      )}
      {scene.mode === "leaves" && (
        <>
          <Clouds />
          <Leaves />
        </>
      )}

      {/* Scenery Zoom Wrapper: keeps tree, hills, and grass locked together during transition */}
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: zoom }] }]} pointerEvents="box-none">
        {/* Background Hill (drawn behind tree) */}
        <LinearGradient colors={scene.hillColorsBack} style={[st.hillBack, dark && { opacity: 0.85 }]} />

        {/* Foreground Hill (drawn behind tree so tree sits fully on top) */}
        <LinearGradient colors={scene.hillColors} style={[st.hillFore, dark && { opacity: 0.95 }]} />

        {/* Background Grass (drawn behind tree roots) */}
        {grassBlades.back.map((b, idx) => {
          const w = [w1, w2, w3, w4][b.group];
          const rotate = w.interpolate({
            inputRange: [-1, 1],
            outputRange: [`${b.initialTilt - 4}deg`, `${b.initialTilt + 4}deg`],
          });
          return (
            <Animated.Image
              key={`bg-${idx}`}
              source={GRASS_IMAGES[b.imageIndex]}
              style={{
                position: "absolute",
                left: b.x,
                bottom: b.bottom,
                width: b.width,
                height: b.height,
                tintColor: scene.grassColors[b.colorIndex],
                opacity: 0.65,
                transform: [{ rotate }],
                transformOrigin: "50% 100%",
              }}
            />
          );
        })}

        {/* The Tree (sitting in front of background hill & grass) */}
        <Pressable onPress={rustle} disabled={leaving} style={st.treeWrap}>
          <Animated.View style={{ transform: [{ rotate: idleRot }], transformOrigin: "50% 100%" }}>
            <Animated.Image
              source={require("../assets/tree.png")}
              resizeMode="contain"
              style={[st.tree, dark && { opacity: 0.92 }]}
            />
          </Animated.View>
        </Pressable>

        {/* Foreground Grass (drawn on top of tree roots, overlapping and blending the base) */}
        {grassBlades.fore.map((b, idx) => {
          const w = [w1, w2, w3, w4][b.group];
          const rotate = w.interpolate({
            inputRange: [-1, 1],
            outputRange: [`${b.initialTilt - 5}deg`, `${b.initialTilt + 5}deg`],
          });
          return (
            <Animated.Image
              key={`fg-${idx}`}
              source={GRASS_IMAGES[b.imageIndex]}
              style={{
                position: "absolute",
                left: b.x,
                bottom: b.bottom,
                width: b.width,
                height: b.height,
                tintColor: scene.grassColors[b.colorIndex],
                transform: [{ rotate }],
                transformOrigin: "50% 100%",
              }}
            />
          );
        })}
      </Animated.View>

      {/* one-shot leaves shaken loose from the canopy */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {bursts.map((b) => (
          <FlutterLeaf
            key={b.id}
            x={b.x}
            size={b.size}
            dur={b.dur}
            delay={0}
            startY={SH * 0.36}
            endY={SH * 0.78}
            once
            onDone={() => setBursts((arr) => arr.filter((v) => v.id !== b.id))}
          />
        ))}
      </View>

      {/* chrome: everything that fades when a life begins */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: chrome }]} pointerEvents={leaving ? "none" : "box-none"}>
        <View style={[st.chrome, { paddingTop: insets.top + space(3), paddingBottom: insets.bottom + space(4) }]} pointerEvents="box-none">
          
          {/* Top Bar Utilities */}
          <View style={st.topBar} pointerEvents="box-none">
            <PressBtn onPress={() => setTrophiesOpen(true)} style={st.topBtn}>
              <Image source={require("../assets/trophy.png")} style={[st.topIcon, { tintColor: dark ? "#EDE4CC" : "#3A3125" }]} />
            </PressBtn>
            <PressBtn onPress={() => setSettingsOpen(true)} style={st.topBtn}>
              <Image source={require("../assets/gear.png")} style={[st.topIcon, { tintColor: dark ? "#EDE4CC" : "#3A3125" }]} />
            </PressBtn>
          </View>

          <View style={st.mast} pointerEvents="none">
            <Text style={st.word}>AEVUM</Text>
            <View style={st.mastRule}>
              <View style={st.ruleLine} />
              <View style={st.ruleDot} />
              <View style={st.ruleLine} />
            </View>
          </View>

          <View style={{ flex: 1 }} pointerEvents="none" />

          <View style={st.menu}>
            <PressBtn onPress={birth} style={[st.birthBtn, shadow.float]}>
              <Text style={st.birthText}>BIRTH</Text>
              <Text style={st.birthSub}>begin a new line</Text>
            </PressBtn>
            
            <PressBtn disabled style={[st.slimBtn, { opacity: 0.35, marginTop: space(2) }]}>
              <Text style={st.slimText}>CONTINUE</Text>
            </PressBtn>

            <PressBtn onPress={() => setCreditsOpen(true)} style={st.creditsBtn} silent>
              <Text style={st.creditsText}>credits</Text>
            </PressBtn>
          </View>
          
          <Pressable onPress={copyUid} style={[st.uidBtn, { bottom: insets.bottom + space(2.5) }]}>
            <Text style={st.uidText}>{copied ? "COPIED!" : "UID: #40E2-8F9A"}</Text>
          </Pressable>

          <Text style={[st.version, { bottom: insets.bottom + space(2.5) }]}>{VERSION}</Text>
        </View>
      </Animated.View>

      {settingsOpen && <SettingsOverlay onClose={() => setSettingsOpen(false)} />}
      {trophiesOpen && <TrophiesSheet onClose={() => setTrophiesOpen(false)} />}
      {creditsOpen && <CreditsOverlay onClose={() => setCreditsOpen(false)} />}
    </Animated.View>
  );
}

const makeStyles = (t: Theme, dark: boolean) =>
  StyleSheet.create({
    root: { flex: 1 },
    sunGlow: {
      position: "absolute",
      alignSelf: "center",
      bottom: SH * 0.22,
      width: SW * 1.3,
      height: SW * 1.3,
      tintColor: "#FFE9B8",
      opacity: 0,
    },
    hillFore: {
      position: "absolute",
      bottom: -SH * 0.12,
      alignSelf: "center",
      width: SW * 1.9,
      height: SH * 0.46,
      borderTopLeftRadius: SW * 0.95,
      borderTopRightRadius: SW * 0.95,
      opacity: dark ? 0.95 : 0.85,
    },
    hillBack: {
      position: "absolute",
      bottom: -SH * 0.17,
      alignSelf: "center",
      width: SW * 2.2,
      height: SH * 0.45,
      borderTopLeftRadius: SW * 1.1,
      borderTopRightRadius: SW * 1.1,
      opacity: dark ? 0.85 : 0.75,
    },
    treeWrap: { position: "absolute", bottom: SH * 0.322, alignSelf: "center" },
    tree: { width: SW * 0.94, height: SW * 0.94 },
    chrome: { flex: 1, paddingHorizontal: space(7) },
    topBar: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      width: "100%",
      paddingHorizontal: space(1),
      marginBottom: space(2),
    },
    topBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: dark ? "rgba(20, 27, 45, 0.45)" : "rgba(255, 255, 255, 0.45)",
      borderWidth: 1.2,
      borderColor: t.line,
    },
    topIcon: {
      width: 20,
      height: 20,
    },
    uidBtn: {
      position: "absolute",
      left: space(4),
    },
    uidText: {
      color: dark ? "rgba(237,228,204,0.3)" : "rgba(58,49,37,0.3)",
      fontSize: 11,
      fontFamily: fonts.body,
      letterSpacing: 0.5,
    },
    mast: { alignItems: "center", marginTop: space(2) },
    word: {
      color: dark ? "#EDE4CC" : "#3A3125",
      fontSize: 46,
      fontFamily: fonts.displayBlack,
      letterSpacing: 12,
      marginLeft: 12,
      textShadowColor: dark ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.6)",
      textShadowRadius: 12,
      textShadowOffset: { width: 0, height: 2 },
    },
    mastRule: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: space(2.5) },
    ruleLine: { width: 52, height: 1.4, backgroundColor: dark ? "rgba(237,228,204,0.45)" : "rgba(58,49,37,0.35)" },
    ruleDot: { width: 5, height: 5, borderRadius: 3, transform: [{ rotate: "45deg" }], backgroundColor: dark ? "#C9A25A" : "#B08A3E" },
    menu: { alignSelf: "stretch", gap: space(2.5) },
    birthBtn: {
      backgroundColor: t.brass,
      borderRadius: radius.pill,
      paddingVertical: space(3.5),
      alignItems: "center",
      width: 250,
      alignSelf: "center",
      borderWidth: 1.2,
      borderColor: t.brassDark,
      ...shadow.float,
    },
    birthText: { color: t.onBrass, fontSize: 21, fontFamily: fonts.displayBlack, letterSpacing: 5, marginLeft: 5 },
    birthSub: { color: t.onBrass, fontSize: 13.5, opacity: 0.85, marginTop: 1, fontFamily: fonts.body },
    slimBtn: {
      borderRadius: radius.pill,
      paddingVertical: space(3),
      alignItems: "center",
      justifyContent: "center",
      width: 250,
      alignSelf: "center",
      backgroundColor: dark ? "rgba(20, 27, 45, 0.55)" : "rgba(255, 255, 255, 0.45)",
      borderWidth: 1.2,
      borderColor: t.line,
    },
    slimText: { color: dark ? "#EDE4CC" : "#3A3125", fontSize: 14, fontFamily: fonts.display, letterSpacing: 3, marginLeft: 3 },
    creditsBtn: { alignSelf: "center", padding: space(2) },
    creditsText: {
      color: dark ? "rgba(237,228,204,0.55)" : "rgba(58,49,37,0.5)",
      fontSize: 13.5,
      fontFamily: fonts.bodyMedium,
      letterSpacing: 1,
    },
    version: {
      position: "absolute",
      right: space(4),
      color: dark ? "rgba(237,228,204,0.3)" : "rgba(58,49,37,0.3)",
      fontSize: 11,
      fontFamily: fonts.body,
    },
  });
