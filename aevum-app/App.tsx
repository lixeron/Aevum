import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { SettingsProvider } from "./themes";
import { SplashIntro } from "./components/SplashIntro";
import { TitleScreen } from "./components/TitleScreen";
import { LoadingInterstitial } from "./components/LoadingInterstitial";
import { HomeScreen } from "./components/HomeScreen";
import { FadeIn } from "./components/ui";
import { useGame } from "./game/useGame";
import { playMusic, stopMusic } from "./game/sound";

type Phase = "splash" | "title" | "loading" | "game";

function GameRoot({ onExitToTitle }: { onExitToTitle: () => void }) {
  const game = useGame();
  return <HomeScreen game={game} onExitToTitle={onExitToTitle} />;
}

export default function App() {
  const [phase, setPhase] = useState<Phase>("splash");
  const [runId, setRunId] = useState(0);

  const [fontsReady] = useFonts({
    "Cinzel-Regular": require("./assets/fonts/Cinzel-Regular.ttf"),
    "Cinzel-Bold": require("./assets/fonts/Cinzel-Bold.ttf"),
    "Cinzel-Black": require("./assets/fonts/Cinzel-Black.ttf"),
    "Alegreya-Regular": require("./assets/fonts/Alegreya-Regular.ttf"),
    "Alegreya-Medium": require("./assets/fonts/Alegreya-Medium.ttf"),
    "Alegreya-Bold": require("./assets/fonts/Alegreya-Bold.ttf"),
  });

  // Music orchestration by phase: silence over the brand splash,
  // title theme on the front door (carries through the loading beat),
  // game theme once a life is underway.
  useEffect(() => {
    if (phase === "splash") stopMusic();
    else if (phase === "title" || phase === "loading") playMusic("title");
    else if (phase === "game") playMusic("game");
  }, [phase]);

  if (!fontsReady) return <View style={{ flex: 1, backgroundColor: "#FBF8F1" }} />;

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        {phase === "splash" && <SplashIntro onDone={() => setPhase("title")} />}
        {phase === "title" && (
          <FadeIn>
            <TitleScreen
              onBegin={() => {
                setRunId((r) => r + 1);
                setPhase("loading");
              }}
            />
          </FadeIn>
        )}
        {phase === "loading" && <LoadingInterstitial onDone={() => setPhase("game")} />}
        {phase === "game" && (
          <FadeIn>
            <GameRoot key={runId} onExitToTitle={() => setPhase("title")} />
          </FadeIn>
        )}
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
