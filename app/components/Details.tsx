const categories = [
  ["toneAndStyle", "Tone & style"],
  ["content", "Content"],
  ["structure", "Structure"],
  ["skills", "Skills"],
] as const;

export default function Details({ feedback }: { feedback: Feedback }) {
  return (
    <div className="feedback-details">
      {categories.map(([key, title], index) => (
        <details key={key} open={index === 0}>
          <summary>
            <span>
              <span className="text-xl font-semibold">{title}</span>
              <span className="text-sm text-gray-500">{feedback[key].score}/100</span>
            </span>
          </summary>
          <div className="feedback-tips">
            {feedback[key].tips.map((tip, tipIndex) => (
              <div key={tipIndex} className={`rounded-xl border p-4 ${tip.type === "good" ? "border-green-200 bg-green-50 text-green-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
                <p className="font-semibold mb-2">{tip.type === "good" ? "✓ " : "↗ "}{tip.tip}</p>
                <p className="text-sm leading-relaxed">{tip.explanation}</p>
              </div>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
