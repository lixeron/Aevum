import React, { useMemo, useRef, useState } from "react";
import { Image, FlatList, Modal, StatusBar, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Game, FeedEntry, stageEmoji } from "../game/useGame";
import { fonts, Theme, radius, shadow, space, useTheme } from "../themes";
import { PressBtn } from "./ui";
import { EventSheet } from "./EventSheet";
import { StatsSheet } from "./StatsSheet";
import { LegacySheet } from "./LegacySheet";
import { SettingsOverlay } from "./SettingsOverlay";

// ============================================================
// The game screen.
//   header  — tinted band: avatar · name · money · gear
//   middle  — the life, chronological, auto-scroll
//   bottom  — raised panel clear of Android nav (safe-area):
//             Legacy · floating Age button · You, vitals bars
// ============================================================

function DeathSheet({ game }: { game: Game; }) {
  const t = useTheme();
  const st = useMemo(() => makeStyles(t), [t]);
  const c = game.character;
  if (!game.lifeOver) return null;
  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => {}}>
      <View style={st.deathScrim}>
        <View style={[st.deathCard, shadow.float]}>
          <Image source={require("../assets/laurel.png")} style={{ width: 58, height: 58 }} />
          <Text style={st.deathName}>{c.name} {c.surname}</Text>
          <Text style={st.deathSub}>{c.age} years · {c.causeOfDeath} · Generation {c.generation}</Text>
          <View style={st.deathRule} />
          <Text style={st.deathLine}>Left behind: ${c.states.money.toLocaleString()}</Text>
          <Text style={st.deathLine}>
            Remembered as: {c.traitIds.length > 0 ? c.traitIds.map((x) => game.pack.traits.find((tr) => tr.id === x)?.name).join(", ") : "unwritten"}
          </Text>
          <PressBtn onPress={game.continueLine} style={[st.continueBtn, shadow.card]}>
            <Text style={st.continueText}>Continue the line</Text>
          </PressBtn>
        </View>
      </View>
    </Modal>
  );
}

export function HomeScreen({ game, onExitToTitle }: { game: Game; onExitToTitle: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const st = useMemo(() => makeStyles(t), [t]);
  const [statsOpen, setStatsOpen] = useState(false);
  const [legacyOpen, setLegacyOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const listRef = useRef<FlatList<FeedEntry>>(null);
  const c = game.character;

  const lineColor = (line: string): string => {
    if (line.includes("✝") || line.includes("↓") || line.includes("✘")) return t.ember;
    if (line.includes("◆") || line.includes("✦")) return t.brassDark;
    if (line.includes("↑") || line.includes("✔")) return t.moss;
    return t.sub;
  };

  return (
    <View style={[st.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle={t.isDark ? "light-content" : "dark-content"} backgroundColor={t.paper} />

      {/* Header band */}
      <View style={[st.headerBand, shadow.card]}>
        <View style={st.headerLeft}>
          <View style={st.avatar}>
            <Text style={{ fontSize: 25 }}>{stageEmoji(c.age)}</Text>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={st.name} numberOfLines={1}>{c.name} {c.surname}</Text>
            <Text style={st.meta}>House {game.dynasty.surname} · Gen {c.generation} · Age {c.age}</Text>
          </View>
        </View>
        <View style={st.headerRight}>
          <View style={st.moneyPill}>
            <Text style={st.moneyText}>${c.states.money.toLocaleString()}</Text>
          </View>
          <PressBtn onPress={() => setSettingsOpen(true)} style={st.gearBtn}>
            <Image source={require("../assets/gear.png")} style={{ width: 21, height: 21, tintColor: t.sub }} />
          </PressBtn>
        </View>
      </View>

      {/* The life */}
      <FlatList
        ref={listRef}
        data={game.feed}
        keyExtractor={(e) => e.key}
        renderItem={({ item }) => (
          <View style={[st.entry, item.kind === "succession" && st.entrySuccession]}>
            <Text style={st.entryAge}>{item.kind === "succession" ? "❦ A new chapter" : `Age ${item.age}`}</Text>
            {item.lines.map((line, i) => (
              <Text key={i} style={[st.entryLine, { color: lineColor(line) }, i === 0 && item.kind === "year" && { color: t.ink }]}>
                {line}
              </Text>
            ))}
          </View>
        )}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: space(5), paddingBottom: space(18), paddingTop: space(3) }}
        onContentSizeChange={() => {
          // Double-tap the scroll: once now, once after layout settles.
          // A single animated scrollToEnd can land short when entries
          // stream in, leaving the newest text just below the fold.
          listRef.current?.scrollToEnd({ animated: true });
          setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 220);
        }}
        ListEmptyComponent={
          <Text style={st.emptyFeed}>A blank page.{"\n"}Every line of this story will be something you chose.</Text>
        }
      />

      {/* Bottom panel — padded past the Android nav bar */}
      <View style={[st.bottomPanel, shadow.float, { paddingBottom: insets.bottom + space(4) }]}>
        <PressBtn onPress={game.ageUp} disabled={game.lifeOver || !!game.pendingEvent} style={[st.ageBtn, shadow.float]}>
          <Text style={st.ageBtnPlus}>＋</Text>
          <Text style={st.ageBtnLabel}>Age up</Text>
        </PressBtn>

        <View style={st.panelRow}>
          <PressBtn onPress={() => setLegacyOpen(true)} style={st.sideBtn}>
            <Text style={st.sideBtnIcon}>❦</Text>
            <Text style={st.sideBtnLabel}>Legacy</Text>
          </PressBtn>
          <View style={{ width: 96 }} />
          <PressBtn onPress={() => setStatsOpen(true)} style={st.sideBtn}>
            <Text style={st.sideBtnIcon}>{stageEmoji(c.age)}</Text>
            <Text style={st.sideBtnLabel}>You</Text>
          </PressBtn>
        </View>

        <PressBtn silent onPress={() => setStatsOpen(true)} style={st.vitalsRow}>
          {([
            ["😊", "Happy", c.states.happiness, false],
            ["❤️", "Health", c.states.health, false],
            ["🌪", "Stress", c.states.stress, true],
          ] as const).map(([emoji, label, value, inverted]) => {
            const bad = inverted ? value >= 70 : value <= 30;
            return (
              <View key={label} style={st.vital}>
                <Text style={st.vitalLabel}>{emoji} {label}</Text>
                <View style={st.vitalTrack}>
                  <View
                    style={[
                      st.vitalFill,
                      { width: `${Math.max(3, Math.min(100, value))}%` as `${number}%` },
                      bad && { backgroundColor: t.ember },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </PressBtn>
      </View>

      <EventSheet game={game} />
      <DeathSheet game={game} />
      {statsOpen && <StatsSheet game={game} onClose={() => setStatsOpen(false)} />}
      {legacyOpen && <LegacySheet game={game} onClose={() => setLegacyOpen(false)} />}
      {settingsOpen && (
        <SettingsOverlay onClose={() => setSettingsOpen(false)} onExitToTitle={() => { setSettingsOpen(false); onExitToTitle(); }} />
      )}
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.paper },

    headerBand: {
      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
      backgroundColor: t.card, marginHorizontal: space(3), marginTop: space(2),
      borderRadius: radius.lg, paddingVertical: space(2.5), paddingHorizontal: space(3.5),
      borderColor: t.line, borderWidth: 1,
    },
    headerLeft: { flexDirection: "row", alignItems: "center", gap: space(2.5), flexShrink: 1 },
    avatar: {
      width: 48, height: 48, borderRadius: 24, backgroundColor: t.brassSoft,
      alignItems: "center", justifyContent: "center",
    },
    name: { color: t.ink, fontSize: 17.5, fontFamily: fonts.bodyBold },
    meta: { color: t.sub, fontSize: 12.5, fontFamily: fonts.body, marginTop: 1 },
    headerRight: { flexDirection: "row", alignItems: "center", gap: space(2) },
    moneyPill: { backgroundColor: t.brassSoft, borderRadius: radius.pill, paddingVertical: space(1.5), paddingHorizontal: space(3) },
    moneyText: { color: t.brassDark, fontSize: 14, fontFamily: fonts.bodyBold },
    gearBtn: { padding: space(1) },

    entry: { marginBottom: space(4) },
    entrySuccession: { backgroundColor: t.brassSoft, borderRadius: radius.md, padding: space(3.5), marginTop: space(2) },
    entryAge: { color: t.brassDark, fontSize: 12.5, fontFamily: fonts.display, marginBottom: space(1), textTransform: "uppercase", letterSpacing: 1.5 },
    entryLine: { fontSize: 15.5, lineHeight: 23, fontFamily: fonts.body },
    emptyFeed: { color: t.faint, fontSize: 15.5, fontFamily: fonts.body, textAlign: "center", marginTop: space(20), lineHeight: 24 },

    bottomPanel: {
      backgroundColor: t.card,
      borderTopLeftRadius: radius.lg + 6, borderTopRightRadius: radius.lg + 6,
      paddingHorizontal: space(5), paddingTop: space(2),
      borderColor: t.line, borderTopWidth: 1,
    },
    ageBtn: {
      position: "absolute", alignSelf: "center", top: -34,
      width: 84, height: 84, borderRadius: 42, backgroundColor: t.brass,
      alignItems: "center", justifyContent: "center",
      borderColor: t.paper, borderWidth: 4,
    },
    ageBtnPlus: { color: t.onBrass, fontSize: 26, fontWeight: "800", lineHeight: 28 },
    ageBtnLabel: { color: t.onBrass, fontSize: 12, fontWeight: "700", marginTop: -2 },

    panelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: space(2) },
    sideBtn: { alignItems: "center", paddingVertical: space(2), paddingHorizontal: space(4) },
    sideBtnIcon: { fontSize: 22, color: t.brassDark },
    sideBtnLabel: { color: t.sub, fontSize: 12, fontWeight: "700", marginTop: 2 },

    vitalsRow: { flexDirection: "row", gap: space(4), paddingTop: space(1) },
    vital: { flex: 1 },
    vitalLabel: { color: t.sub, fontSize: 11.5, fontWeight: "700", marginBottom: space(1.5) },
    vitalTrack: { height: 8, backgroundColor: t.cardAlt, borderRadius: 4 },
    vitalFill: { height: 8, backgroundColor: t.moss, borderRadius: 4 },

    deathScrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.72)", justifyContent: "center", padding: space(7) },
    deathCard: { backgroundColor: t.paper, borderRadius: radius.lg + 4, padding: space(7), alignItems: "center" },
    deathMark: { color: t.brassDark, fontSize: 34 },
    deathName: { color: t.ink, fontSize: 23, fontFamily: fonts.display, letterSpacing: 1, marginTop: space(2) },
    deathSub: { color: t.sub, fontSize: 13, marginTop: space(1) },
    deathRule: { height: 1, backgroundColor: t.line, alignSelf: "stretch", marginVertical: space(4) },
    deathLine: { color: t.sub, fontSize: 15.5, fontFamily: fonts.body, lineHeight: 25, textAlign: "center" },
    continueBtn: { backgroundColor: t.brass, borderRadius: radius.pill, paddingVertical: space(3.5), paddingHorizontal: space(9), marginTop: space(6) },
    continueText: { color: t.onBrass, fontSize: 16, fontFamily: fonts.bodyBold },
  });
