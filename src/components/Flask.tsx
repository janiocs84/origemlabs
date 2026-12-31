import Image from "next/image";

/** Frasco do logo, mostrado quando a cena 3D não pode ser desenhada. */
export function FlaskFallback() {
  return <Image src="/img/pocao_ink.svg" alt="" width={107} height={173} className="fallback" />;
}
