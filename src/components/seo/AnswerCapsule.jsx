export default function AnswerCapsule({ text, className = '' }) {
  if (!text) return null;
  return (
    <p
      className={`text-sm leading-relaxed text-ink-secondary max-w-2xl ${className}`.trim()}
    >
      {text}
    </p>
  );
}
