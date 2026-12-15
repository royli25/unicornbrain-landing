const QUESTIONS = [
  {
    q: "What gets saved?",
    a: "Decisions, findings and the reasons behind them. Start a line with “Decision:” and it’s saved on the spot. The rest is picked out when a session goes quiet, and anything that isn’t company work is left alone.",
  },
  {
    q: "Where does our knowledge live?",
    a: "In private storage your team owns, as plain text files with their full history. You can read them without us, and take them with you.",
  },
  {
    q: "What happens when two decisions disagree?",
    a: "If one clearly replaces the other, agents get the new one and the old one stays on record. If it isn’t clear, the brain flags it and asks a person which stands.",
  },
  {
    q: "Can teammates see my sessions?",
    a: "They see work in company projects while it’s happening: your messages, what the agent says and its steps. Type /private and that session comes off the team’s view.",
  },
  {
    q: "Can agents act without us?",
    a: "They can research, file and keep the board up to date. Agents set to ask first never send or post anything. They leave a draft and wait for your yes.",
  },
];

export function Questions() {
  return (
    <div className="border-t border-line">
      {QUESTIONS.map(({ q, a }) => (
        <details key={q} name="questions" className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-[18px] font-medium sm:text-[20px] [&::-webkit-details-marker]:hidden">
            {q}
            <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-fg-3 transition-transform duration-200 ease-out group-open:rotate-45" stroke="currentColor" strokeWidth={1.75} aria-hidden>
              <path d="M8 2v12M2 8h12" />
            </svg>
          </summary>
          <p className="max-w-[640px] pb-6 text-[16px] leading-relaxed text-fg-2">{a}</p>
        </details>
      ))}
    </div>
  );
}
