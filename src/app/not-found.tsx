import Link from "next/link";
import { Header } from "@/components/Header";
import { PotionRunner } from "@/components/PotionRunner";

export default function NotFound() {
  return (
    <>
      <div className="glow" aria-hidden="true" />
      <Header />
      <main className="wrap over lost">
        <h1 className="display">Esta página não existe</h1>
        <p className="lead">
          Volte para o <Link href="/" className="font-semibold underline">início</Link> ou aproveite para jogar uma
          partida.
        </p>
        <div className="mt-10 text-foreground">
          <PotionRunner />
        </div>
      </main>
    </>
  );
}
