import React, { useMemo } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { Game } from "../game/useGame";
import { Theme, radius, shadow, space, useTheme } from "../themes";
import { PressBtn } from "./ui";
import { sfxClose, sfxOpen } from "../game/sound";

// The dynasty view: reputation, heirlooms, and the chronicle of
// every completed life. This screen is Aevum's identity.
export function LegacySheet({ game, onClose }: { game: Game; onClose: () => void }) {
  // Sheet voice: swoosh in on mount, swoosh out on close.
  React.useEffect(() => { sfxOpen(); }, []);
  const close = () => { sfxClose(); onClose(); };

  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const d = game.dynasty;
  const repPct = Math.round(((d.familyReputation + 100) / 200) * 100);

  return (
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <View style={styles.scrim}>
        <View style={[styles.sheet, shadow.float]}>
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text style={styles.title}>House {d.surname}</Text>
            <PressBtn onPress={close} style={styles.closeBtn}>
              <Text style={styles.closeText}>Done</Text>
            </PressBtn>
          </View>
          <Text style={styles.subtitle}>Generation {d.generation}</Text>

          <ScrollView style={{ marginTop: space(3) }}>
            <Text style={styles.section}>Family reputation</Text>
            <View style={styles.repTrack}>
              <View style={[styles.repFill, { width: `${Math.max(3, repPct)}%` as `${number}%` }, d.familyReputation < 0 && { backgroundColor: t.ember }]} />
            </View>
            <Text style={styles.repText}>
              {d.familyReputation > 20 ? "The name opens doors." : d.familyReputation < -20 ? "The name closes doors." : "The name is still being written."}
            </Text>

            <Text style={styles.section}>Heirlooms</Text>
            {d.heirlooms.length === 0 && <Text style={styles.empty}>Nothing passed down yet. Live a life worth inheriting.</Text>}
            {d.heirlooms.map((h) => (
              <View key={h.id} style={[styles.card, shadow.card]}>
                <Text style={styles.cardTitle}>❦ {h.name}</Text>
              </View>
            ))}

            <Text style={styles.section}>The chronicle</Text>
            {d.chronicle.length === 0 && <Text style={styles.empty}>No lives completed yet. This one is the first page.</Text>}
            {d.chronicle.map((line, i) => (
              <View key={i} style={styles.chronicleRow}>
                <Text style={styles.chronicleText}>{line}</Text>
              </View>
            ))}
            <View style={{ height: space(10) }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: t.paper,
    borderTopLeftRadius: radius.lg + 6,
    borderTopRightRadius: radius.lg + 6,
    padding: space(6),
    height: "86%",
  },
  grabber: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: t.line, marginBottom: space(4) },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { color: t.ink, fontSize: 23, fontWeight: "800" },
  subtitle: { color: t.sub, fontSize: 13, marginTop: space(0.5) },
  closeBtn: { backgroundColor: t.brassSoft, borderRadius: radius.pill, paddingVertical: space(1.5), paddingHorizontal: space(4) },
  closeText: { color: t.brassDark, fontSize: 14, fontWeight: "700" },
  section: { color: t.brassDark, fontSize: 13, fontWeight: "800", letterSpacing: 1, marginTop: space(6), marginBottom: space(2), textTransform: "uppercase" },
  repTrack: { height: 10, backgroundColor: t.cardAlt, borderRadius: 5 },
  repFill: { height: 10, backgroundColor: t.brass, borderRadius: 5 },
  repText: { color: t.sub, fontSize: 14, marginTop: space(2) },
  card: { backgroundColor: t.card, borderRadius: radius.md, padding: space(3.5), marginBottom: space(2), borderColor: t.line, borderWidth: 1 },
  cardTitle: { color: t.brassDark, fontSize: 15, fontWeight: "700" },
  chronicleRow: { borderLeftColor: t.brass, borderLeftWidth: 3, paddingLeft: space(3), marginBottom: space(3) },
  chronicleText: { color: t.sub, fontSize: 14, lineHeight: 20 },
  empty: { color: t.faint, fontSize: 14, fontStyle: "italic" },
  });
