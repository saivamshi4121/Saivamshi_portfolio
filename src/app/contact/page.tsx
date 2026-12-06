import ContactForm, { CopyEmail } from "@/components/ContactForm";
import { contactCopy } from "@/content/contact";
import { availability, chrome, links } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import styles from "../milestone.module.css";

const socials = ["github", "linkedin", "instagram"] as const;

export const metadata = pageMetadata("/contact");

export default function Page() {
  return (
    <div className={styles.shell}>
      <header className={styles.heading}>
        <p className={styles.mono}>{contactCopy.label}</p>
        <h1>{contactCopy.heading} <em>{contactCopy.emphasis}</em></h1>
        {!availability.startsWith("[ADD") && <p>{availability}</p>}
      </header>
      <div className={styles.contactLayout}>
        <ContactForm />
        <div className={styles.contactLinks}>
          {links.email && links.email !== "[ADD]" && <CopyEmail email={links.email} />}
          {socials.filter((social) => links[social] && links[social] !== "[ADD]").map((social) => (
            <a key={social} className={styles.link} href={links[social]}>{chrome.social[social]}</a>
          ))}
        </div>
      </div>
    </div>
  );
}
