import { ParticleFieldBackground } from "@/components/effects/ParticleFieldBackground";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/sections/Hero";
import { Impact } from "@/components/sections/Impact";
import { Portfolio } from "@/components/sections/Portfolio";
import { Solutions } from "@/components/sections/Solutions";
import { TechStack } from "@/components/sections/TechStack";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-background">
      <ParticleFieldBackground />
      <Header />
      <main className="relative z-10 isolate">
        <Hero />
        <Portfolio />
        <Impact />
        <Solutions />
        <TechStack />
      </main>
      <Footer />
    </div>
  );
}
