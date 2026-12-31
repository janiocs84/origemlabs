import { Flask } from "@/components/Flask";
import { MAILTO, SITE } from "@/data/site";

export function Contact() {
  return (
    <section id="contato" className="overflow-hidden bg-green">
      <div className="wrap grid items-end gap-10 pt-16 md:grid-cols-[1fr_auto] md:pt-24">
        <div className="pb-16 md:pb-24">
          <h2 className="title max-w-[18ch]">Tem um processo que ainda depende de planilha?</h2>
          <p className="mt-5 max-w-[46ch] text-lg">
            Conte como funciona hoje. A gente responde com uma ideia de solução e os próximos passos.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            {SITE.whatsapp ? (
              <a href={`https://wa.me/${SITE.whatsapp}`} className="btn bg-ink text-white">
                Chamar no WhatsApp
              </a>
            ) : null}
            <a href={MAILTO} className={SITE.whatsapp ? "py-3 font-semibold underline" : "btn bg-ink text-white"}>
              {SITE.email}
            </a>
            <a href={`https://www.instagram.com/${SITE.instagram}`} className="py-3 font-semibold underline">
              @{SITE.instagram} no Instagram
            </a>
          </div>
        </div>
        <Flask glass="#121316" liquid="#ffffff" className="-mb-6 hidden h-80 md:block" />
      </div>
    </section>
  );
}
