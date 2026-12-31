import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/data/projects";
import { MAILTO, SITE } from "@/data/site";

/** Final escuro da página: convite, contato e rodapé. */
export function Contact() {
  return (
    <div className="night" data-night>
      <section id="contato" className="wrap final">
        <div className="over">
          <h2 className="display">O próximo projeto pode ser o seu.</h2>
          <p className="lead">Conte o que hoje toma tempo da sua equipe. A gente responde com uma ideia de solução.</p>
          <div className="actions">
            {SITE.whatsapp ? (
              <a href={`https://wa.me/${SITE.whatsapp}`} className="pill bright">
                Chamar no WhatsApp
              </a>
            ) : null}
            <a href={MAILTO} className="pill bright">
              {SITE.email}
            </a>
            <a href={`https://www.instagram.com/${SITE.instagram}`} className="pill">
              @{SITE.instagram}
            </a>
          </div>
        </div>
        <div className="stage" data-shape="flask" data-line-end />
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
