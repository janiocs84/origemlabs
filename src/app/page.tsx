import Image from "next/image";
import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { FlaskFallback } from "@/components/Flask";
import { Header } from "@/components/Header";
import { Line } from "@/components/Line";
import { COMING_SOON, PROJECTS } from "@/data/projects";
import { MANIFESTO, SERVICES, STEPS } from "@/data/site";

export default function Home() {
  return (
    <>
      <Line />
      <Experience />
      <Header />
      <main>
        <section className="hero">
          <div className="stage" data-shape="flask" data-line-start>
            <FlaskFallback />
          </div>
          <div className="over wrap">
            <h1 className="display">Ideias entram. Sistemas saem.</h1>
            <p className="lead">
              Somos a Origem Labs, um laboratório de software. Criamos sistemas, sites e aplicativos sob medida.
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

        <section id="projetos">
          <div className="wrap over intro">
            <h2 className="display">O que já saiu do laboratório</h2>
          </div>
          {PROJECTS.map((project, index) => (
            <article key={project.slug} className={`wrap chapter ${index % 2 ? "flip" : ""}`}>
              <div className="stage" data-shape={project.shape} />
              <div className="over copy">
                <p className="kind">{project.kind}</p>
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

        <div className="cross" data-cross />

        <section className="wrap manifesto">
          <div className="over phrases">
            {MANIFESTO.map((item) => (
              <div key={item.title}>
                <h2 className="outline-text" data-fill>
                  {item.title}
                </h2>
                <p className="lead">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="stage" data-shape="cursor" />
        </section>

        <div className="cross" data-cross />

        <section id="servicos" className="wrap over">
          <h2 className="display">O que fazemos</h2>
          <dl className="services">
            {SERVICES.map((service) => (
              <div key={service.title}>
                <dt>{service.title}</dt>
                <dd>{service.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="cross" data-cross />

        <section id="metodo" className="wrap over method">
          <h2 className="display">Primeiro a gente ouve. Depois constrói.</h2>
          <ol>
            {STEPS.map((step) => (
              <li key={step.title}>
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
