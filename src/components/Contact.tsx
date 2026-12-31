import Image from "next/image";
import Link from "next/link";
import { Sprites } from "@/components/Sprites";
import { PROJECTS } from "@/data/projects";
import { MAILTO, SITE } from "@/data/site";

/** Final da página: convite, contato e rodapé. */
export function Contact() {
  return (
    <div className="launch">
      <Sprites set="launch" />
      <section id="contato" className="wrap final">
        <div className="over">
          <h2>
            <span className="pixel">Tem uma ideia?</span>
            <span className="display">Bora lançar isso.</span>
          </h2>
          <p className="lead">Conte o que hoje toma tempo da sua equipe. A gente responde com uma ideia de solução.</p>
          <div className="actions">
            {SITE.whatsapp ? (
              <a href={`https://wa.me/${SITE.whatsapp}`} className="pill solid">
                Chamar no WhatsApp
              </a>
            ) : null}
            <a href={MAILTO} className="pill solid">
              {SITE.email}
            </a>
            <a href={`https://www.instagram.com/${SITE.instagram}`} className="pill">
              @{SITE.instagram}
            </a>
          </div>
        </div>
        <div className="stage" data-shape="rocket" />
      </section>
      <footer className="wrap over footer">
        <Image src="/img/labs_01.svg" alt="Origem Labs" width={150} height={47} />
        <ul>
          {PROJECTS.map((project) => (
            <li key={project.slug}>
              <Link href={`/projetos/${project.slug}`}>{project.title}</Link>
            </li>
          ))}
        </ul>
        <p>© {new Date().getFullYear()} Origem Labs</p>
      </footer>
    </div>
  );
}
