import React, { useMemo, useRef } from "react";
import { Animated, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { fonts, radius, shadow, space, THEMES, ThemeName, useSettings } from "../themes";
import { PressBtn } from "./ui";
import { sfxClose, sfxOpen } from "../game/sound";

// Dead Route-style hover panel: dims the screen, floats a card,
// never navigates away. Available from title and in-game.
export function SettingsOverlay({
  onClose, onExitToTitle,
}: { onClose: () => void; onExitToTitle?: () => void }) {
  // Sheet voice: swoosh in on mount, swoosh out on close.
  React.useEffect(() => { sfxOpen(); }, []);
  const close = () => { sfxClose(); onClose(); };

  const s = useSettings();
  const t = s.theme;
  const op = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(op, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [op]);

  const st = useMemo(() => makeStyles(t), [t]);

  const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
    <View style={st.row}>
      <Text style={st.rowLabel}>{label}</Text>
      <PressBtn onPress={() => onChange(!value)} style={[st.toggle, value && { backgroundColor: t.brass }]}>
        <View style={[st.knob, value && { alignSelf: "flex-end" }]} />
      </PressBtn>
    </View>
  );

  return (
    <Modal transparent animationType="none" visible onRequestClose={close}>
      <Animated.View style={[st.scrim, { opacity: op }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <View style={[st.panel, shadow.float]}>
          <Text style={st.title}>Settings</Text>

          <Text style={st.section}>Theme</Text>
          <View style={st.chips}>
            {(Object.keys(THEMES) as ThemeName[]).map((name) => (
              <PressBtn
                key={name}
                onPress={() => s.setThemeName(name)}
                style={[st.chip, s.themeName === name && { backgroundColor: t.brass, borderColor: t.brass }]}
              >
                <Text style={[st.chipText, s.themeName === name && { color: t.onBrass }]}>
                  {THEMES[name].label}
                </Text>
              </PressBtn>
            ))}
          </View>

          <Text style={st.section}>Audio</Text>
          <Toggle label="Music" value={s.music} onChange={s.setMusic} />
          {s.music && (
            <View style={st.row}>
              <Text style={st.rowLabel}>Music volume</Text>
              <View style={st.volRow}>
                {[0.2, 0.4, 0.6, 0.8, 1.0].map((v) => (
                  <PressBtn key={v} silent onPress={() => s.setMusicVol(v)} style={[st.volDot, s.musicVol >= v - 0.01 && { backgroundColor: t.brass, borderColor: t.brass }]}>
                    <View />
                  </PressBtn>
                ))}
              </View>
            </View>
          )}
          <Toggle label="Sound effects" value={s.sound} onChange={s.setSound} />
          <Toggle label="Vibration" value={s.haptics} onChange={s.setHaptics} />

          {onExitToTitle && (
            <PressBtn onPress={onExitToTitle} style={st.exitBtn}>
              <Text style={st.exitText}>Abandon line · return to title</Text>
            </PressBtn>
          )}

          <PressBtn onPress={close} style={st.closeBtn}>
            <Text style={st.closeText}>Done</Text>
          </PressBtn>
        </View>
      </Animated.View>
    </Modal>
  );
}

const makeStyles = (t: ReturnType<typeof useSettings>["theme"]) =>
  StyleSheet.create({
    scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center", padding: space(7) },
    panel: { backgroundColor: t.paper, borderRadius: radius.lg, padding: space(6), alignSelf: "stretch", borderColor: t.line, borderWidth: 1 },
    title: { color: t.ink, fontSize: 21, fontFamily: fonts.display, letterSpacing: 2, marginBottom: space(2) },
    section: { color: t.brassDark, fontSize: 12, fontFamily: fonts.bodyBold, letterSpacing: 1.8, textTransform: "uppercase", marginTop: space(4), marginBottom: space(2) },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: space(2) },
    chip: { borderColor: t.line, borderWidth: 1.5, borderRadius: radius.pill, paddingVertical: space(2), paddingHorizontal: space(3.5), backgroundColor: t.card },
    chipText: { color: t.ink, fontSize: 13.5, fontFamily: fonts.bodyBold },
    row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: space(2) },
    rowLabel: { color: t.ink, fontSize: 16, fontFamily: fonts.bodyMedium },
    volRow: { flexDirection: "row", gap: 7 },
    volDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: t.line, backgroundColor: t.cardAlt },
    toggle: { width: 52, height: 30, borderRadius: 15, backgroundColor: t.cardAlt, padding: 3, justifyContent: "center" },
    knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: t.card, alignSelf: "flex-start", ...shadow.card },
    exitBtn: { marginTop: space(5), backgroundColor: t.emberSoft, borderRadius: radius.md, paddingVertical: space(3), alignItems: "center" },
    exitText: { color: t.ember, fontSize: 14.5, fontFamily: fonts.bodyBold },
    closeBtn: { marginTop: space(3), backgroundColor: t.brass, borderRadius: radius.pill, paddingVertical: space(3), alignItems: "center" },
    closeText: { color: t.onBrass, fontSize: 15.5, fontFamily: fonts.bodyBold },
  });
