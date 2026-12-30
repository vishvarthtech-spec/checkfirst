import type { ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Experience } from "@/components/landing/Experience";
import { Faq } from "@/components/landing/Faq";
import { SiteHeader } from "@/components/landing/SiteHeader";
import styles from "@/components/landing/landing.module.css";
import {
  agents, chapters, cta, faq, footer, hero, links, pricing, proof, segments, start, team, trust, voices, waysIn,
} from "@/content/landing";

function Title({ children }: { children: ReactNode }) {
  return <Heading level={2} className={styles.title} textWrap="balance">{children}</Heading>;
}

function Lede({ children }: { children: ReactNode }) {
  return <Text type="large" as="p" color="secondary" className={styles.lede}>{children}</Text>;
}

/** Copy pinned on screen while its 3D scene plays out. */
function Pinned({ scene, id, label, children }: { scene: number; id: string; label: string; children: ReactNode }) {
  return (
    <section id={id} data-scene={scene} className={styles.pinned} aria-label={label}>
      <article className={styles.pin}>
        <section className={styles.copy}>{children}</section>
      </article>
    </section>
  );
}

/** Longer copy that scrolls past a settled 3D scene. */
function Flowing({ scene, id, label, children }: { scene: number; id: string; label: string; children: ReactNode }) {
  return (
    <section id={id} data-scene={scene} className={styles.flowing} aria-label={label}>
      <article className={styles.column}>{children}</article>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Experience />
      <SiteHeader />
      <main id="top" className={styles.main}>
        <section data-scene={0} className={styles.hero}>
          <article className={styles.copy}>
            <Text type="label" as="p" color="accent" weight="semibold">{hero.product}</Text>
            <Heading level={1} className={styles.display}>
              {hero.title.map((line) => <span key={line}>{line} </span>)}
              <em>{hero.accent}</em>
            </Heading>
            <Lede>{hero.body}</Lede>
            <nav className={styles.actions} aria-label="Get started">
              <Button size="lg" variant="primary" label="Book a demo" href={links.demo} />
              <Button size="lg" label="Estimate your savings" href={links.calculator} />
            </nav>
            <Text type="supporting" as="p" color="secondary">{hero.note}</Text>
            <ul className={styles.assurances}>
              {hero.assurances.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        </section>

        <Pinned scene={1} id="proof" label="Results">
          <Heading level={2} className={styles.bigStat}>
            <span>{proof.title}</span> <strong>{proof.value}</strong> <span>{proof.unit}</span>
          </Heading>
          <Lede>{proof.body}</Lede>
          <dl className={styles.stats}>
            {proof.stats.map((s) => (
              <section key={s.value}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </section>
            ))}
          </dl>
          <Link href={links.results}>See the case studies</Link>
        </Pinned>

        <section data-cover className={styles.panel}>
          <header className={styles.intro}>
            <Title>{voices.title}</Title>
            <Lede>{voices.intro}</Lede>
          </header>
          <ul className={styles.voices}>
            {voices.items.map((v) => (
              <li key={v.text}>
                <Text type="large" as="p">{v.text}</Text>
                <Text type="supporting" as="p" weight="semibold">{v.who}</Text>
                <Text type="supporting" as="p" color="secondary">{v.org}</Text>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" aria-label="How it works">
          {chapters.map((c, i) => (
            <Pinned key={c.id} scene={i + 2} id={c.id} label={c.name}>
              <Text type="label" as="p" color="accent" weight="semibold">{`Step ${i + 1} of ${chapters.length}: ${c.name}`}</Text>
              <Title>{c.title}</Title>
              <Lede>{c.body}</Lede>
              <ul className={styles.facts}>
                {c.facts.map((f) => (
                  <li key={f.label} data-tone={f.tone}><strong>{f.value}</strong> {f.label}</li>
                ))}
              </ul>
            </Pinned>
          ))}
        </section>

        <Flowing scene={9} id="industries" label="Who it is for">
          <Title>{segments.title}</Title>
          <Lede>{segments.body}</Lede>
          <ul className={styles.rows}>
            {segments.items.map((s) => (
              <li key={s.name}>
                <a href={s.href} className={styles.rowLink}>
                  <Text type="large" weight="semibold">{s.name}</Text>
                  <Text type="body" color="secondary">{s.detail}</Text>
                </a>
              </li>
            ))}
          </ul>
          <Text type="label" as="p" weight="semibold">{segments.rolesLabel}</Text>
          <nav className={styles.actions} aria-label="By role">
            {segments.roles.map((r) => <Button key={r.name} size="sm" label={r.name} href={r.href} />)}
          </nav>
        </Flowing>

        <section data-cover className={styles.panel}>
          <header className={styles.intro}><Title>{waysIn.title}</Title></header>
          <ul className={styles.ways}>
            {waysIn.items.map((w, i) => (
              <li key={w.name}>
                <Heading level={3}>{w.name}</Heading>
                <Text type="body" as="p" color="secondary">{w.detail}</Text>
                <Button label={w.action} variant={i === 0 ? "primary" : "secondary"} href={w.href} />
              </li>
            ))}
          </ul>
          <nav className={styles.press} aria-label="Checkfirst in the press">
            <Text type="label" color="secondary">In the press</Text>
            {waysIn.press.map((p) => <a key={p.name} href={p.href}>{p.name}</a>)}
          </nav>
        </section>

        <Flowing scene={10} id="agents" label="Agents">
          <Title>{agents.title}</Title>
          <Lede>{agents.body}</Lede>
          <ul className={styles.rows}>
            {agents.items.map((a) => (
              <li key={a.name} className={styles.agent}>
                <Text type="body" weight="semibold">{a.name}</Text>
                <Text type="supporting" color="secondary">{a.kind}</Text>
              </li>
            ))}
          </ul>
          <Text type="body" as="p" color="secondary">{agents.note}</Text>
          <dl className={styles.definitions}>
            {agents.rules.map((r) => (
              <section key={r.name}><dt>{r.name}</dt><dd>{r.detail}</dd></section>
            ))}
          </dl>
        </Flowing>

        <Flowing scene={11} id="trust" label="Security and governance">
          <Title>{trust.title}</Title>
          <Lede>{trust.body}</Lede>
          <dl className={styles.definitions}>
            {trust.items.map((r) => (
              <section key={r.name}><dt>{r.name}</dt><dd>{r.detail}</dd></section>
            ))}
          </dl>
          <nav className={styles.actions} aria-label="Security resources">
            <Button label="Trust centre" href={links.trust} />
            <Button label="Live status" href={links.status} />
          </nav>
        </Flowing>

        <section data-cover className={styles.panel}>
          <header className={styles.intro}>
            <Title>{team.title}</Title>
            <Lede>{team.body}</Lede>
            <Link href={links.about}>Meet the team</Link>
          </header>
        </section>

        <Flowing scene={12} id="start" label="How we start">
          <Title>{start.title}</Title>
          <Lede>{start.body}</Lede>
          <ol className={styles.steps}>
            {start.steps.map((s) => (
              <li key={s.name}>
                <Text type="supporting" color="accent" weight="semibold">{s.when}</Text>
                <Heading level={3}>{s.name}</Heading>
                <Text type="body" color="secondary">{s.detail}</Text>
              </li>
            ))}
          </ol>
          <Heading level={3}>{start.needTitle}</Heading>
          <ul className={styles.assurances}>
            {start.needs.map((n) => <li key={n}>{n}</li>)}
          </ul>
        </Flowing>

        <section data-cover className={styles.panel}>
          <article className={styles.split}>
            <header className={styles.intro}>
              <Title>{pricing.title}</Title>
              <Lede>{pricing.body}</Lede>
              <Button label="Get your estimate" href={links.calculator} />
            </header>
            <dl className={styles.definitions}>
              {pricing.points.map((r) => (
                <section key={r.name}><dt>{r.name}</dt><dd>{r.detail}</dd></section>
              ))}
            </dl>
          </article>
          <article id="faq" className={styles.split}>
            <header className={styles.intro}><Title>{faq.title}</Title></header>
            <section><Faq /></section>
          </article>
        </section>

        <Pinned scene={13} id="cta" label="Book a demo">
          <Title>{cta.title}</Title>
          <Lede>{cta.body}</Lede>
          <nav className={styles.actions} aria-label="Book a demo">
            <Button size="lg" variant="primary" label="Book a demo" href={links.demo} />
            <Button size="lg" label="Take the product tour" href={links.tour} />
          </nav>
        </Pinned>
      </main>

      <footer data-cover className={styles.footer}>
        <section className={styles.footerTop}>
          <address>
            <strong>Checkfirst</strong>
            <a href={`mailto:${footer.email}`}>{footer.email}</a>
            <span>{footer.address}</span>
          </address>
          {footer.groups.map((g) => (
            <nav key={g.name} aria-label={g.name}>
              <strong>{g.name}</strong>
              {g.items.map((item) => <a key={item.label} href={item.href}>{item.label}</a>)}
            </nav>
          ))}
        </section>
        <section className={styles.legal}>
          <span>{footer.legal}</span>
          {footer.policies.map((p) => <a key={p.label} href={p.href}>{p.label}</a>)}
        </section>
      </footer>
    </>
  );
}
