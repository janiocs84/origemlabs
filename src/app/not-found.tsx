import Link from "next/link";
import { Header } from "@/components/Header";
import { PotionRunner } from "@/components/PotionRunner";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap pt-10 pb-20">
        <h1 className="title">Esta página não existe</h1>
        <p className="mt-4 text-lg">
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
