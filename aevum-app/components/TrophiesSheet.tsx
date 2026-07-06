import React, { useMemo } from "react";
import { Image, Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { Theme, radius, shadow, space, useTheme } from "../themes";
import { PressBtn } from "./ui";
import { sfxClose, sfxOpen } from "../game/sound";

// Trophy definitions live now; tracking arrives with the save system.
const TROPHIES: { name: string; desc: string }[] = [
  { name: "First Page", desc: "Complete a full life." },
  { name: "The Long Way", desc: "Live past 90." },
  { name: "Made", desc: "Take the oath." },
  { name: "Clean Slate", desc: "Earn the Reformed trait." },
  { name: "Ring the Bell", desc: "Take a company public." },
  { name: "Stockholm Calling", desc: "Answer the 4 a.m. phone call." },
  { name: "The Key", desc: "Climb from the street back to a home of your own." },
  { name: "Five Generations", desc: "Carry one house to Generation 5." },
];

export function TrophiesSheet({ onClose }: { onClose: () => void }) {
  // Sheet voice: swoosh in on mount, swoosh out on close.
  React.useEffect(() => { sfxOpen(); }, []);
  const close = () => { sfxClose(); onClose(); };

  const t = useTheme();
  const st = useMemo(() => makeStyles(t), [t]);
  return (
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <View style={st.scrim}>
        <View style={[st.sheet, shadow.float]}>
          <View style={st.header}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Image source={require("../assets/laurel.png")} style={{ width: 30, height: 30 }} />
              <Text style={st.title}>Trophies</Text>
            </View>
            <PressBtn onPress={close} style={st.closeBtn}>
              <Text style={st.closeText}>Done</Text>
            </PressBtn>
          </View>
          <Text style={st.note}>Locked for now — trophy tracking unlocks with the save system.</Text>
          <ScrollView style={{ marginTop: space(3) }}>
            {TROPHIES.map((tr) => (
              <View key={tr.name} style={st.row}>
                <Image source={require("../assets/trophy.png")} style={{ width: 26, height: 26, opacity: 0.9 }} />
                <View style={{ flex: 1 }}>
                  <Text style={st.name}>{tr.name}</Text>
                  <Text style={st.desc}>{tr.desc}</Text>
                </View>
              </View>
            ))}
            <View style={{ height: space(8) }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
    sheet: { backgroundColor: t.paper, borderTopLeftRadius: radius.lg + 6, borderTopRightRadius: radius.lg + 6, padding: space(6), height: "72%" },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    title: { color: t.ink, fontSize: 23, fontWeight: "800" },
    closeBtn: { backgroundColor: t.brassSoft, borderRadius: radius.pill, paddingVertical: space(1.5), paddingHorizontal: space(4) },
    closeText: { color: t.brassDark, fontSize: 14, fontWeight: "700" },
    note: { color: t.faint, fontSize: 13, marginTop: space(1.5), fontStyle: "italic" },
    row: { flexDirection: "row", gap: space(3), alignItems: "center", backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.md, padding: space(3.5), marginBottom: space(2), opacity: 0.6 },
    lock: { fontSize: 22 },
    name: { color: t.ink, fontSize: 15.5, fontWeight: "700" },
    desc: { color: t.sub, fontSize: 13.5, marginTop: 1 },
  });
