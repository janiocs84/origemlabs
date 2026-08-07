import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllProjectSlugs,
  getProjectBySlug,
} from "@/data/projects";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: "Projeto não encontrado — OrigemLabs" };
  }

  return {
    title: `${project.title} — OrigemLabs`,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6 md:px-10">
        <Link
          href="/#portfolio"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Origem
          <span className="text-accent">Labs</span>
        </Link>
        <Link
          href="/#portfolio"
          className="text-sm text-muted transition-colors hover:text-accent"
        >
          ← Voltar ao portfólio
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-24 md:px-10">
        <div
          className="relative mt-4 aspect-[16/10] overflow-hidden rounded-2xl border border-white/10"
          data-image-placeholder="true"
          data-project-slug={project.slug}
          data-replace-src={project.image}
        >
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 80% 60% at 80% 10%, ${project.accent}33, transparent 55%),
                radial-gradient(ellipse 70% 50% at 10% 90%, ${project.accent}22, transparent 50%),
                linear-gradient(160deg, #1a1c20 0%, #121316 55%, #161a12 100%)
              `,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        </div>

        <div className="mt-10 max-w-3xl">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {project.category} · {project.year}
          </span>
          <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            {project.description}
          </p>

          <div className="mt-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              Stack
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-foreground/90"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-12 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/#contato"
              className="inline-flex items-center justify-center bg-accent px-7 py-3.5 text-sm font-semibold text-background transition-transform hover:scale-[1.02]"
            >
              Quero um projeto assim
            </Link>
            <Link
              href="/#portfolio"
              className="inline-flex items-center justify-center border border-white/15 px-7 py-3.5 text-sm text-foreground transition-colors hover:border-accent/40 hover:text-accent"
            >
              Ver outros projetos
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
