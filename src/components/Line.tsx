/** Fio verde que acompanha a rolagem. O traçado é calculado em src/experience/line.ts. */
export function Line() {
  return (
    <svg className="line" data-line aria-hidden="true">
      <path className="line-track" />
      <path className="line-glow" />
      <path className="line-body" />
      <path className="line-core" />
      <circle r="7" />
    </svg>
  );
}
