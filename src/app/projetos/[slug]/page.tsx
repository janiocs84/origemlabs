import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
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
      <Header />
      <main>
        <section style={{ background: project.colors.field, color: project.colors.text }}>
          <div className="wrap grid items-end gap-x-14 gap-y-5 pt-14 pb-10 md:grid-cols-[1fr_1fr] md:pt-20">
            <div>
              <h1 className="title">{project.title}</h1>
              <p className="mt-3 font-semibold">
                {project.kind}. {project.status}.
              </p>
            </div>
            <p className="max-w-[52ch] text-lg">{project.description}</p>
          </div>
          <figure className="wrap pb-14 md:pb-20">
            <Image
              src={project.image}
              alt={project.imageAlt}
              width={1600}
              height={1000}
              priority
              sizes="(min-width: 1280px) 1240px, 100vw"
              className="h-auto w-full rounded-lg ring-1 ring-current/30"
            />
            {project.imageNote ? <figcaption className="mt-3 text-sm">{project.imageNote}</figcaption> : null}
          </figure>
        </section>

        <section className="wrap grid gap-x-14 gap-y-10 py-16 md:grid-cols-[1fr_2fr] md:py-24">
          <div>
            <h2 className="title">O que ele faz</h2>
            <p className="mt-6 text-ink/75">Feito com {project.stack.join(", ")}.</p>
          </div>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {project.features.map((feature) => (
              <div key={feature.title}>
                <dt className="text-xl font-bold tracking-tight">{feature.title}</dt>
                <dd className="mt-2">{feature.text}</dd>
              </div>
            ))}
          </dl>
          {project.extraImage ? (
            <Image
              src={project.extraImage.src}
              alt={project.extraImage.alt}
              width={1600}
              height={1000}
              sizes="(min-width: 1280px) 1240px, 100vw"
              className="h-auto w-full rounded-lg ring-1 ring-current/30 md:col-span-2"
            />
          ) : null}
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
