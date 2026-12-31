import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/data/projects";
import { MAILTO, SITE } from "@/data/site";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="wrap flex flex-wrap items-start justify-between gap-x-16 gap-y-10 py-14">
        <div>
          <Image src="/img/labs_01.svg" alt="Origem Labs" width={150} height={47} className="h-10 w-auto" />
          <p className="mt-4 max-w-[34ch] text-white/75">{SITE.description}</p>
          <p className="mt-4 flex flex-wrap gap-x-6">
            <a href={MAILTO} className="py-2.5 underline">{SITE.email}</a>
            <a href={`https://www.instagram.com/${SITE.instagram}`} className="py-2.5 underline">@{SITE.instagram}</a>
          </p>
        </div>
        <ul className="grid gap-x-12 sm:grid-cols-2">
          {PROJECTS.map((project) => (
            <li key={project.slug}>
              <Link href={`/projetos/${project.slug}`} className="block py-2.5 hover:underline">
                {project.title}
              </Link>
            </li>
          ))}
        </ul>
        <p className="w-full text-sm text-white/75">© {new Date().getFullYear()} Origem Labs</p>
      </div>
    </footer>
  );
}
