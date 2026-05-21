import type { MoodLog } from "@/lib/couples";
import { useUIMode } from "@/context/UIModeContext";

function getMoodMessage(moods: MoodLog[]) {
  if (moods.length < 2) return null;
  const [first, second] = moods;

  if (first.mood === "stressed" && second.mood === "stressed") {
    return "❤️ Both felt stressed today. Suggested: 📞 15 min comfort call";
  }
  if (first.mood === "happy" && second.mood === "happy") {
    return "🎉 Both happy today! Share something fun.";
  }
  if (first.mood === "tired" && second.mood === "tired") {
    return "😴 Both tired. Rest together on call.";
  }

  return "💌 Different moods today. Send each other a kind message.";
}

export function MoodDisplay({ moods }: { moods: MoodLog[] }) {
  const { isDev } = useUIMode();
  const message = getMoodMessage(moods);
  if (!message) return null;

  const mood = moods[0]?.mood;
  const moodStyle =
    mood === "happy"
      ? "bg-orange-100 text-pink-700"
      : mood === "tired"
        ? "bg-purple-950 text-purple-100"
        : "bg-purple-100 text-purple-700";
  const moodEmoji = mood === "happy" ? "🌸" : mood === "tired" ? "🌙" : "🫧";

  return (
    <div className={isDev ? "mode-card p-4 font-mono text-sm" : `rounded-3xl p-4 text-sm font-bold ${moodStyle}`}>
      {isDev ? (
        <span>{message.replaceAll(" ", "_").toUpperCase()}</span>
      ) : (
        <span className="flex items-center gap-3">
          <span className="text-3xl">{moodEmoji}</span>
          {message}
        </span>
      )}
    </div>
  );
}
