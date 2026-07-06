import React, { useRef } from "react";
import { Animated, Pressable, StyleProp, Text, ViewStyle } from "react-native";
import { radius, shadow, space, useTheme } from "../themes";
import { sfxTap } from "../game/sound";

// Animated Pressable: the style (including position/size) lives on the
// Pressable itself, so the hit-box always matches the visual. The old
// version put the style on an inner view, which collapsed the touch
// target to zero whenever the style used absolute positioning — that
// was the "settings gear does nothing" bug.
const APressable = Animated.createAnimatedComponent(Pressable);

// Press-scale + haptic + click on everything tappable.
export function PressBtn({
  onPress, disabled, style, children, silent,
}: {
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  silent?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) =>
    Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <APressable
      disabled={disabled}
      hitSlop={6}
      onPressIn={() => !disabled && to(0.96)}
      onPressOut={() => to(1)}
      onPress={() => {
        if (disabled) return;
        if (!silent) sfxTap();
        onPress?.();
      }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </APressable>
  );
}

export function PrimaryBtn({ label, onPress, disabled }: { label: string; onPress?: () => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <PressBtn
      onPress={onPress}
      disabled={disabled}
      style={[
        { backgroundColor: t.brass, borderRadius: radius.pill, paddingVertical: space(4), paddingHorizontal: space(8), alignItems: "center" },
        shadow.card,
        disabled && { opacity: 0.45 },
      ]}
    >
      <Text style={{ color: t.onBrass, fontSize: 17, fontWeight: "700", letterSpacing: 0.5 }}>{label}</Text>
    </PressBtn>
  );
}

// Mount fade — the "smooth transition" wrapper between app phases.
export function FadeIn({ children, duration = 350 }: { children: React.ReactNode; duration?: number }) {
  const op = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(op, { toValue: 1, duration, useNativeDriver: true }).start();
  }, [op, duration]);
  return <Animated.View style={{ flex: 1, opacity: op }}>{children}</Animated.View>;
}
