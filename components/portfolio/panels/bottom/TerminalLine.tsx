interface TerminalLineProps {
  prompt?: string;
  content: string;
  className?: string;
}

export function TerminalLine({
  prompt = "$",
  content,
  className = "",
}: TerminalLineProps) {
  return (
    <div className={`flex gap-2 text-xs font-mono leading-relaxed ${className}`}>
      {prompt && <span className="text-[#8cb8f8] shrink-0">{prompt}</span>}
      <span className="text-[#b8c5dc] whitespace-pre-wrap">{content}</span>
    </div>
  );
}
