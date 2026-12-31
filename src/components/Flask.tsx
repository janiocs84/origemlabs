type FlaskProps = { glass: string; liquid: string; className?: string };

/** Frasco da marca, com as cores do projeto. Mesmo desenho de public/img/pocao.svg. */
export function Flask({ glass, liquid, className }: FlaskProps) {
  return (
    <svg viewBox="0 0 1.02 1.65" className={className} aria-hidden="true" fillRule="evenodd">
      <path
        fill={glass}
        d="M0 1.39l0 -0.15 0.1 0 0 -0.15 0.11 0 0 -0.15 0.1 0 0 -0.3 -0.07 0 0 -0.15 0.54 0 0 0.15 -0.07 0 0 0.3 0.1 0 0 0.15 0.11 0 0 0.15 0.1 0 0 0.3 -0.14 0 0 0.11 -0.74 0 0 -0.11 -0.14 0 0 -0.15zm0.57 -0.75l-0.12 0 0 0.3 -0.1 0 0 0.15 -0.11 0 0 0.15 -0.1 0 0 0.26 0.74 0 0 -0.26 -0.1 0 0 -0.15 -0.11 0 0 -0.15 -0.1 0 0 -0.3z"
      />
      <path
        fill={liquid}
        d="M0.4 1.15l-0.1 0 0 0.15 -0.11 0 0 0.15 0.64 0 0 -0.15 -0.11 0 0 -0.15 -0.32 0zm0 0.14l0.05 0 0 0.02 0.02 0 0 0.05 -0.02 0 0 0.02 -0.05 0 0 -0.02 -0.03 0 0 -0.05 0.03 0 0 -0.02zm0.17 -0.08l0.06 0 0 0.02 0.02 0 0 0.06 -0.02 0 0 0.02 -0.06 0 0 -0.02 -0.02 0 0 -0.06 0.02 0 0 -0.02z"
      />
      <g fill={liquid}>
        <path className="bubble" d="M0.29 0.2h0.2v0.06h0.04v0.14h-0.04v0.06h-0.2v-0.06h-0.04v-0.14h0.04z" />
        <path className="bubble bubble-2" d="M0.61 0.17h0.1v0.04h0.05v0.08h-0.05v0.05h-0.1v-0.05h-0.04v-0.08h0.04z" />
        <path className="bubble bubble-3" d="M0.51 0h0.1v0.11h-0.1z" />
      </g>
    </svg>
  );
}
