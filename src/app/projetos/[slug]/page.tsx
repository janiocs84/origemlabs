import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Header } from "@/components/Header";
import { PROJECTS, getProjectBySlug } from "@/data/projects";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProjectBySlug((await params).slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProjectBySlug((await params).slug);
  if (!project) notFound();

  return (
    <>
      <div className="glow" aria-hidden="true" />
      <Experience />
      <Header />
      <main>
        <section className="wrap project-top">
          <div className="over">
            <h1>
              <span className="pixel">{project.kind}</span>
              <span className="display">{project.title}</span>
            </h1>
            <p className="lead">{project.description}</p>
            {project.image ? null : <p className="status">{project.status}</p>}
            {project.url ? (
              <div className="actions">
                <a href={project.url} className="pill solid">
                  Abrir o {project.title}
                </a>
              </div>
            ) : null}
          </div>
          <div className="stage" data-shape={project.shape} />
        </section>

        <section className="wrap over project-body">
          {project.image ? (
            <figure>
              <Image
                src={project.image.src}
                alt={project.image.alt}
                width={1600}
                height={1000}
                sizes="(min-width: 1280px) 1180px, 100vw"
                data-tilt
              />
              <figcaption>{project.image.note}</figcaption>
            </figure>
          ) : null}
          <h2 className="display">O que ele faz</h2>
          <dl className="services">
            {project.features.map((feature) => (
              <div key={feature.title}>
                <dt>{feature.title}</dt>
                <dd>{feature.text}</dd>
              </div>
            ))}
          </dl>
          <p className="stack">Feito com {project.stack.join(", ")}.</p>
          {project.extraImage ? (
            <Image
              src={project.extraImage.src}
              alt={project.extraImage.alt}
              width={1600}
              height={1000}
              sizes="(min-width: 1280px) 1180px, 100vw"
              data-tilt
            />
          ) : null}
        </section>
      </main>
      <Contact />
    </>
  );
}
