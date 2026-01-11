interface SummaryViewProps {
  summary?: string;
}

  export function SummaryView({ summary }: SummaryViewProps) {
  if (!summary) {
    return <p className="text-muted-foreground italic">No summary available yet.</p>;
  }

  return (
    <div className="prose prose-sm max-w-none">
      <p className="text-foreground leading-relaxed">{summary}</p>
    </div>
  );
}
