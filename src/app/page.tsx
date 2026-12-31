import Image from "next/image";
import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { FlaskFallback } from "@/components/Flask";
import { Header } from "@/components/Header";
import { Sprites } from "@/components/Sprites";
import { COMING_SOON, PROJECTS } from "@/data/projects";
import { FORMULAS, STEPS } from "@/data/site";

export default function Home() {
  return (
    <>
      <div className="glow" aria-hidden="true" />
      <Experience />
      <Header />
      <main>
        <section className="hero">
          <Sprites set="hero" />
          <div className="stage" data-shape="monster">
            <FlaskFallback />
          </div>
          <div className="over wrap">
            <h1>
              <span className="pixel">Laboratório de software</span>
              <span className="display">Ideias entram. Sistemas saem.</span>
            </h1>
            <p className="lead">
              Na Origem Labs, a gente mistura estratégia, design e código até virar sistema, site ou aplicativo sob
              medida para a sua empresa.
            </p>
            <div className="actions">
              <a href="#projetos" className="pill solid">
                Ver os projetos
              </a>
              <a href="#contato" className="pill">
                Falar com a gente
              </a>
            </div>
          </div>
        </section>

        <section id="projetos" className="projects">
          <Sprites set="projects" />
          <div className="wrap over intro">
            <h2>
              <span className="pixel">Experiências que deram certo</span>
              <span className="display">O que já saiu do laboratório</span>
            </h2>
          </div>
          {PROJECTS.map((project, index) => (
            <article key={project.slug} className={`wrap chapter ${index % 2 ? "flip" : ""}`}>
              <div className="stage" data-shape={project.shape} />
              <div className="over copy">
                <p className="pixel">{project.kind}</p>
                <h3 className="display">{project.title}</h3>
                <p className="lead">{project.summary}</p>
                {project.image ? (
                  <figure>
                    <Image
                      src={project.image.src}
                      alt={project.image.alt}
                      width={1600}
                      height={1000}
                      sizes="(min-width: 900px) 58vw, 100vw"
                      data-tilt
                    />
                    <figcaption>{project.image.note}</figcaption>
                  </figure>
                ) : (
                  <p className="status">{project.status}</p>
                )}
                <ul className="features">
                  {project.features.slice(0, 2).map((feature) => (
                    <li key={feature.title}>
                      <strong>{feature.title}</strong>
                      {feature.text}
                    </li>
                  ))}
                </ul>
                <Link href={`/projetos/${project.slug}`} className="pill">
                  Conhecer o {project.slug.startsWith("jr") ? "projeto da JR" : project.title}
                </Link>
              </div>
            </article>
          ))}
          <p className="wrap over soon">Em breve: {COMING_SOON.join(", ")}.</p>
        </section>

        <section id="servicos" className="rail" data-rail>
          <div className="rail-view">
            <div className="wrap over rail-head">
              <h2>
                <span className="pixel">O que fazemos</span>
                <span className="display">Fórmulas da casa</span>
              </h2>
              <div className="stage" data-shape="slime" />
            </div>
            <ul className="over">
              {FORMULAS.map((card) => (
                <li key={card.title}>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="metodo" className="wrap over method">
          <h2>
            <span className="pixel">Como funciona</span>
            <span className="display">A receita tem quatro doses</span>
          </h2>
          <ol>
            {STEPS.map((step) => (
              <li key={step.title}>
                <Image src={step.potion} alt="" width={107} height={173} />
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Contact />
    </>
  );
}
