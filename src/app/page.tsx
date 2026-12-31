import Image from "next/image";
import Link from "next/link";
import { Contact } from "@/components/Contact";
import { Flask } from "@/components/Flask";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PROJECTS, getProjectBySlug } from "@/data/projects";
import { SERVICES, STEPS } from "@/data/site";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="wrap grid items-end gap-x-12 gap-y-5 pt-8 pb-10 md:grid-cols-[1.5fr_1fr] md:pt-12 md:pb-12">
          <h1 className="title">Criamos o sistema que a sua operação precisa</h1>
          <p className="max-w-[44ch] text-lg">
            Somos um laboratório de software. Fazemos sistemas, sites e aplicativos sob medida, e estes são alguns dos
            nossos projetos.
          </p>
        </section>

        <nav aria-label="Projetos" className="grid grid-cols-2 lg:grid-cols-4">
          {PROJECTS.map((project) => (
            <a
              key={project.slug}
              href={`#${project.slug}`}
              className="group flex flex-col items-center justify-end gap-5 px-3 pt-8 pb-6 text-center lg:min-h-[min(56vh,500px)] lg:pt-12"
              style={{ background: project.colors.field, color: project.colors.text }}
            >
              <Flask
                glass={project.colors.glass}
                liquid={project.colors.liquid}
                className="h-36 transition-transform duration-300 group-hover:-translate-y-2 sm:h-48 lg:h-[min(38vh,330px)]"
              />
              <span className="font-bold group-hover:underline sm:text-lg">{project.title}</span>
            </a>
          ))}
        </nav>

        <section id="projetos" className="wrap pt-14 pb-10 md:pt-20">
          <h2 className="title">Projetos</h2>
        </section>

        {PROJECTS.map((project, index) => (
          <article
            key={project.slug}
            id={project.slug}
            style={{ background: project.colors.field, color: project.colors.text }}
          >
            <div
              className={`wrap grid items-center gap-x-14 gap-y-8 py-14 md:py-20 ${index % 2 ? "lg:grid-cols-[1.7fr_1fr]" : "lg:grid-cols-[1fr_1.7fr]"}`}
            >
              <div className={index % 2 ? "lg:order-2" : undefined}>
                <h3 className="title">{project.title}</h3>
                <p className="mt-3 font-semibold">{project.kind}</p>
                <p className="mt-5 max-w-[42ch] text-lg">{project.summary}</p>
                <Link
                  href={`/projetos/${project.slug}`}
                  className="btn mt-7"
                  style={{ background: project.colors.text, color: project.colors.field }}
                >
                  Conhecer o projeto
                </Link>
              </div>
              <figure className={index % 2 ? "lg:-ml-[6vw]" : "lg:-mr-[6vw]"}>
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  width={1600}
                  height={1000}
                  sizes="(min-width: 1024px) 62vw, 100vw"
                  className="h-auto w-full rounded-lg ring-1 ring-current/30"
                />
                {project.imageNote ? <figcaption className="mt-3 text-sm">{project.imageNote}</figcaption> : null}
              </figure>
            </div>
          </article>
        ))}

        <section id="servicos" className="wrap py-20 md:py-28">
          <h2 className="title max-w-[20ch]">O que fazemos</h2>
          <div className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-3">
            {SERVICES.map((service) => {
              const example = getProjectBySlug(service.example);
              return (
                <div key={service.title} className="flex flex-col">
                  {example ? (
                    <Flask glass="#121316" liquid={example.colors.liquid} className="h-20 self-start" />
                  ) : null}
                  <h3 className="mt-6 text-2xl font-bold tracking-tight">{service.title}</h3>
                  <p className="mt-3">{service.text}</p>
                  {example ? (
                    <Link href={`/projetos/${example.slug}`} className="mt-2 py-2.5 font-semibold underline">
                      Exemplo: {example.title}
                    </Link>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section id="como" className="bg-ink text-white">
          <div className="wrap py-20 md:py-24">
            <h2 className="title">Como funciona</h2>
            <ol className="mt-12 grid gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li key={step.title}>
                  <span
                    aria-hidden="true"
                    className="block h-4 bg-white/15"
                    style={{
                      background: `linear-gradient(90deg, var(--green) ${(index + 1) * 25}%, #33353b ${(index + 1) * 25}%)`,
                      marginRight: 6,
                    }}
                  />
                  <h3 className="mt-5 text-2xl font-bold tracking-tight">{step.title}</h3>
                  <p className="mt-2 max-w-[26ch] text-white/80">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Contact />
      </main>
      <Footer />
    </>
  );
}
