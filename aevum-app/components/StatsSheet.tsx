import React, { useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { Game } from "../game/useGame";
import { ATTRIBUTE_IDS, RANK_THRESHOLDS, rankOf, stars } from "../engine/types";
import { Theme, radius, shadow, space, useTheme } from "../themes";
import { PressBtn } from "./ui";
import { sfxClose, sfxOpen } from "../game/sound";

const ATTR_BLURBS: Record<string, string> = {
  charisma: "How rooms respond to you.",
  physicality: "What the body can be asked to do.",
  intellect: "How fast the world makes sense.",
  resolve: "What it takes to knock you off course.",
  empathy: "How clearly you feel other people.",
};

// Bottom sheet. Tap any row to expand its detail. Counters are
// deliberately never shown — the player feels them, never reads them.
export function StatsSheet({ game, onClose }: { game: Game; onClose: () => void }) {
  // Sheet voice: swoosh in on mount, swoosh out on close.
  React.useEffect(() => { sfxOpen(); }, []);
  const close = () => { sfxClose(); onClose(); };

  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const [open, setOpen] = useState<string | null>(null);
  const c = game.character;
  const xpToNext = (xp: number) => (rankOf(xp) >= 5 ? null : RANK_THRESHOLDS[rankOf(xp)] - xp);

  const Row = ({
    id, name, xp, blurb,
  }: { id: string; name: string; xp: number; blurb: string }) => {
    const expanded = open === id;
    return (
      <PressBtn onPress={() => setOpen(expanded ? null : id)} style={styles.row}>
        <View style={styles.rowTop}>
          <Text style={styles.rowName}>{name}</Text>
          <Text style={styles.stars}>{stars(xp)}</Text>
        </View>
        {expanded && (
          <View style={{ marginTop: space(2) }}>
            <Text style={styles.blurb}>{blurb}</Text>
            <View style={styles.xpTrack}>
              <View
                style={[
                  styles.xpFill,
                  { width: `${Math.min(100, Math.round((xp / RANK_THRESHOLDS[4]) * 100))}%` as `${number}%` },
                ]}
              />
            </View>
            <Text style={styles.xpText}>
              {xp} xp{xpToNext(xp) !== null ? ` · ${xpToNext(xp)} to next rank` : " · mastered"}
            </Text>
          </View>
        )}
      </PressBtn>
    );
  };

  return (
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <View style={styles.scrim}>
        <View style={[styles.sheet, shadow.float]}>
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text style={styles.title}>{c.name} {c.surname}</Text>
            <PressBtn onPress={close} style={styles.closeBtn}>
              <Text style={styles.closeText}>Done</Text>
            </PressBtn>
          </View>
          <Text style={styles.subtitle}>Generation {c.generation} · Age {c.age}</Text>

          <ScrollView style={{ marginTop: space(3) }}>
            <Text style={styles.section}>Attributes</Text>
            {ATTRIBUTE_IDS.map((id) => (
              <Row key={id} id={id} name={id[0].toUpperCase() + id.slice(1)} xp={c.attributes[id].xp} blurb={ATTR_BLURBS[id]} />
            ))}

            <Text style={styles.section}>Skills</Text>
            {game.pack.skills.filter((s) => (c.skills[s.id]?.xp ?? 0) > 0).map((s) => (
              <Row key={s.id} id={s.id} name={s.name} xp={c.skills[s.id].xp} blurb={s.description} />
            ))}
            {game.pack.skills.every((s) => (c.skills[s.id]?.xp ?? 0) === 0) && (
              <Text style={styles.empty}>Nothing learned yet.</Text>
            )}

            <Text style={styles.section}>Traits — earned</Text>
            {c.traitIds.length === 0 && (
              <Text style={styles.empty}>Character is built by choices. None made yet.</Text>
            )}
            {c.traitIds.map((tid) => {
              const t = game.pack.traits.find((x) => x.id === tid)!;
              return (
                <View key={tid} style={[styles.traitCard, shadow.card]}>
                  <Text style={styles.traitName}>◆ {t.name}</Text>
                  <Text style={styles.blurb}>{t.description}</Text>
                </View>
              );
            })}

            <Text style={styles.section}>Wants</Text>
            {c.activeWantIds.length === 0 && <Text style={styles.empty}>Content, for now.</Text>}
            {c.activeWantIds.map((wid) => {
              const w = game.pack.wants.find((x) => x.id === wid)!;
              return <Text key={wid} style={styles.want}>✦ {w.name}</Text>;
            })}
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
  row: { backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.md, padding: space(3.5), marginBottom: space(2) },
  rowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowName: { color: t.ink, fontSize: 16, fontWeight: "600" },
  stars: { color: t.brass, fontSize: 16, letterSpacing: 2 },
  blurb: { color: t.sub, fontSize: 14, lineHeight: 20 },
  xpTrack: { height: 6, backgroundColor: t.cardAlt, borderRadius: 3, marginTop: space(2) },
  xpFill: { height: 6, backgroundColor: t.brass, borderRadius: 3 },
  xpText: { color: t.faint, fontSize: 12, marginTop: space(1) },
  traitCard: { backgroundColor: t.card, borderRadius: radius.md, padding: space(3.5), marginBottom: space(2), borderColor: t.line, borderWidth: 1 },
  traitName: { color: t.brassDark, fontSize: 15, fontWeight: "700", marginBottom: space(1) },
  want: { color: t.sub, fontSize: 15, paddingVertical: space(1.5) },
  empty: { color: t.faint, fontSize: 14, fontStyle: "italic", paddingVertical: space(1) },
  });
