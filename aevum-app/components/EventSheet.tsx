import React, { useMemo } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { Game } from "../game/useGame";
import { availableChoices } from "../engine/simulation";
import { describeRequirement, eventText } from "../engine/character";
import { Theme, radius, shadow, space, useTheme } from "../themes";
import { PressBtn } from "./ui";

export function EventSheet({ game }: { game: Game }) {
  const t = useTheme();
  const st = useMemo(() => makeStyles(t), [t]);
  const ev = game.pendingEvent;

  // Anti-scumming shuffle (Dead Route quiz rule): choice order is
  // randomized per presentation, so muscle memory can't play for you.
  const options = useMemo(() => {
    if (!ev) return [];
    const opts = availableChoices(game.character, ev);
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return opts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ev?.id]);

  if (!ev) return null;
  const narration = eventText(game.character, ev);

  return (
    <Modal transparent animationType="slide" visible onRequestClose={() => {}}>
      <View style={st.scrim}>
        <View style={[st.sheet, shadow.float]}>
          <View style={st.grabber} />
          <View style={st.ageChip}>
            <Text style={st.ageChipText}>Age {game.character.age}</Text>
          </View>
          <Text style={st.title}>{ev.title}</Text>
          <ScrollView style={{ flexGrow: 0, maxHeight: 190 }}>
            <Text style={st.narration}>{narration}</Text>
          </ScrollView>
          <View style={{ marginTop: space(4) }}>
            {options.map(({ choice, unlocked }) => (
              <PressBtn
                key={choice.id}
                disabled={!unlocked}
                onPress={() => game.choose(choice)}
                style={[st.choice, !unlocked && st.choiceLocked]}
              >
                <Text style={[st.choiceText, !unlocked && { color: t.faint }]}>
                  {unlocked ? choice.label : `🔒  ${choice.label}`}
                </Text>
                {!unlocked && choice.requires && (
                  <Text style={st.gate}>{describeRequirement(game.pack, choice.requires)}</Text>
                )}
              </PressBtn>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
    sheet: { backgroundColor: t.paper, borderTopLeftRadius: radius.lg + 6, borderTopRightRadius: radius.lg + 6, padding: space(6), paddingBottom: space(9) },
    grabber: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: t.line, marginBottom: space(4) },
    ageChip: { alignSelf: "flex-start", backgroundColor: t.brassSoft, borderRadius: radius.pill, paddingVertical: space(1), paddingHorizontal: space(3), marginBottom: space(2) },
    ageChipText: { color: t.brassDark, fontSize: 12, fontWeight: "700" },
    title: { color: t.ink, fontSize: 24, fontWeight: "800", marginBottom: space(2) },
    narration: { color: t.sub, fontSize: 16, lineHeight: 24 },
    choice: { backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: radius.md, paddingVertical: space(3.5), paddingHorizontal: space(4), marginTop: space(2.5) },
    choiceLocked: { backgroundColor: t.cardAlt, opacity: 0.75 },
    choiceText: { color: t.ink, fontSize: 16, fontWeight: "600" },
    gate: { color: t.brassDark, fontSize: 12, marginTop: space(1), fontWeight: "600" },
  });
