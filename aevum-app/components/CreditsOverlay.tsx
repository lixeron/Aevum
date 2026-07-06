import React, { useMemo, useRef } from "react";
import { Animated, Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Theme, fonts, radius, shadow, space, useTheme } from "../themes";
import { PressBtn } from "./ui";
import { sfxClose, sfxOpen } from "../game/sound";

// Small credits card. The studio line lives here now instead of
// squatting on the title screen.
export function CreditsOverlay({ onClose }: { onClose: () => void }) {
  // Sheet voice: swoosh in on mount, swoosh out on close.
  React.useEffect(() => { sfxOpen(); }, []);
  const close = () => { sfxClose(); onClose(); };

  const t = useTheme();
  const st = useMemo(() => makeStyles(t), [t]);
  const op = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(op, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [op]);

  return (
    <Modal transparent animationType="none" visible onRequestClose={close}>
      <Animated.View style={[st.scrim, { opacity: op }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <View style={[st.panel, shadow.float]}>
          <Image source={require("../assets/laurel.png")} style={{ width: 44, height: 44, marginBottom: 6 }} />
          <Text style={st.title}>AEVUM</Text>
          <View style={st.rule} />
          <Text style={st.line}>an Astoylo game</Text>
          <Text style={st.line}>designed & built by Lixeron</Text>
          <Text style={st.small}>type: Cinzel & Alegreya (OFL)</Text>
          <PressBtn onPress={close} style={st.closeBtn}>
            <Text style={st.closeText}>Close</Text>
          </PressBtn>
        </View>
      </Animated.View>
    </Modal>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center", padding: space(9) },
    panel: { backgroundColor: t.paper, borderRadius: radius.lg, padding: space(6), alignSelf: "stretch", alignItems: "center", borderColor: t.line, borderWidth: 1 },
    title: { color: t.ink, fontSize: 24, fontFamily: fonts.displayBlack, letterSpacing: 7, marginLeft: 7 },
    rule: { width: 42, height: 1.4, backgroundColor: t.brass, marginVertical: space(3) },
    line: { color: t.sub, fontSize: 15.5, fontFamily: fonts.bodyMedium, marginTop: 2 },
    small: { color: t.faint, fontSize: 12.5, fontFamily: fonts.body, marginTop: space(3) },
    closeBtn: { marginTop: space(5), backgroundColor: t.brass, borderRadius: radius.pill, paddingVertical: space(2.5), paddingHorizontal: space(8) },
    closeText: { color: t.onBrass, fontSize: 15, fontFamily: fonts.bodyBold },
  });
