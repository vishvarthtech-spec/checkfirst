import type { ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Journey } from "@/components/journey/Journey";
import { JourneyHeader } from "@/components/journey/JourneyHeader";
import { Questions } from "@/components/journey/Questions";
import styles from "@/components/journey/journey.module.css";
import { StepRail, WorkflowWindow } from "@/components/journey/Workflow";
import flow from "@/components/journey/workflow.module.css";
import { nextSteps, tour } from "@/content/journey";
import { today } from "@/content/workflow";
import {
  agents, chapters, cta, faq, footer, hero, links, pricing, proof, segments, start, team, trust, voices, waysIn,
} from "@/content/landing";

const steps = chapters.map((c) => (c.id === "today" ? { ...c, ...today } : c));

function Title({ children }: { children: ReactNode }) {
  return <Heading level={2} className={styles.title} textWrap="balance">{children}</Heading>;
}

/**
 * One stop on the flight. Stops alternate sides, matching the camera in
 * world.ts. "pinned" holds short copy still; "flowing" lets long copy scroll.
 */
function Stop({ index, id, label, flowing = false, children }: {
  index: number; id: string; label: string; flowing?: boolean; children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-stop={index}
      data-side={index % 2 ? "right" : "left"}
      className={flowing ? styles.flowing : styles.pinned}
      aria-label={label}
    >
      <article className={styles.frame}>
        <section className={styles.copy}>{children}</section>
      </article>
    </section>
  );
}

function Definitions({ items }: { items: { name: string; detail: string }[] }) {
  return (
    <dl className={styles.definitions}>
      {items.map((r) => <section key={r.name}><dt>{r.name}</dt><dd>{r.detail}</dd></section>)}
    </dl>
  );
}

export default function JourneyPage() {
  return (
    <>
      <Journey />
      <JourneyHeader />
      <main id="top" className={styles.main}>
        <section data-stop={0} data-side="left" className={styles.hero}>
          <article className={styles.copy}>
            <Heading level={1} className={styles.display}>
              {hero.title.map((line) => <span key={line}>{line} </span>)}
              <em>{hero.accent}</em>
            </Heading>
            <p className={styles.lede}>{hero.body}</p>
            <nav className={styles.actions} aria-label="Get started">
              <Button size="lg" variant="primary" label="Book a demo" href={links.demo} />
              <Button size="lg" label="Estimate your savings" href={links.calculator} />
            </nav>
            <p className={styles.note}>{hero.note}</p>
            <ul className={styles.checks}>{hero.assurances.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
        </section>

        <Stop index={1} id="proof" label="Results">
          <Heading level={2} className={styles.record}>
            <span>{proof.title}</span> <strong>{proof.value} {proof.unit}</strong>
          </Heading>
          <p className={styles.lede}>{proof.body}</p>
          <dl className={styles.stats}>
            {proof.stats.map((s) => <section key={s.value}><dt>{s.value}</dt><dd>{s.label}</dd></section>)}
          </dl>
          <Link href={links.results}>See the case studies</Link>
        </Stop>

        <section data-cover className={styles.voices} aria-label={voices.title}>
          <article className={styles.voicesFrame}>
            <header>
              <Heading level={2} className={styles.title}>{voices.title}</Heading>
              <p className={styles.lede}>{voices.intro}</p>
            </header>
            <ul className={styles.track}>
              {voices.items.map((v) => (
                <li key={v.text}>
                  <p>{v.text}</p>
                  <p><strong>{v.who}</strong><br />{v.org}</p>
                </li>
              ))}
            </ul>
          </article>
        </section>

        <section id="how" aria-label="How it works">
          {steps.map((c, i) => (
            <section key={c.id} data-stop={i + 2} data-side="left" className={flow.step} aria-label={`Step ${i + 1}: ${c.name}`}>
              {/* Links land where the window is complete, not on the bare scene. */}
              <span id={c.id} className={flow.anchor} />
              <article className={flow.frame}>
                <header className={flow.copy}>
                  <p className={flow.name}>{`${i + 1}. ${c.name}`}</p>
                  <Title>{c.title}</Title>
                  <p className={styles.lede}>{c.body}</p>
                </header>
                <WorkflowWindow id={c.id} />
                <StepRail steps={steps} current={i} />
              </article>
            </section>
          ))}
        </section>

        <Stop index={9} id="industries" label="Who it is for" flowing>
          <Title>{segments.title}</Title>
          <p className={styles.lede}>{segments.body}</p>
          <ul className={styles.rows}>
            {segments.items.map((s) => (
              <li key={s.name}><a href={s.href}><strong>{s.name}</strong><span>{s.detail}</span></a></li>
            ))}
          </ul>
          <p className={styles.note}>{segments.rolesLabel}</p>
          <nav className={styles.actions} aria-label="By role">
            {segments.roles.map((r) => <Button key={r.name} size="sm" label={r.name} href={r.href} />)}
          </nav>
        </Stop>

        <section data-cover className={styles.panel}>
          <header className={styles.intro}><Title>{waysIn.title}</Title></header>
          <ul className={styles.ways}>
            {[...waysIn.items, { name: tour.title, detail: tour.body, action: tour.action, href: tour.href }].map((w, i) => (
              <li key={w.name}>
                <Heading level={3} className={styles.wayName}>{w.name}</Heading>
                <p>{w.detail}</p>
                <Button label={w.action} variant={i === 0 ? "primary" : "secondary"} href={w.href} />
              </li>
            ))}
          </ul>
          <nav className={styles.press} aria-label="Checkfirst in the press">
            <span>In the press</span>
            {waysIn.press.map((p) => <a key={p.name} href={p.href}>{p.name}</a>)}
          </nav>
        </section>

        <Stop index={10} id="agents" label="Agents" flowing>
          <Title>{agents.title}</Title>
          <p className={styles.lede}>{agents.body}</p>
          <ul className={styles.jobs}>
            {agents.items.map((a) => <li key={a.name}><strong>{a.name}</strong><span>{a.kind}</span></li>)}
          </ul>
          <p className={styles.note}>{agents.note}</p>
          <Definitions items={agents.rules} />
        </Stop>

        <Stop index={11} id="trust" label="Security and governance" flowing>
          <Title>{trust.title}</Title>
          <p className={styles.lede}>{trust.body}</p>
          <Definitions items={trust.items} />
          <nav className={styles.actions} aria-label="Security resources">
            <Button label="Trust centre" href={links.trust} />
            <Button label="Live status" href={links.status} />
          </nav>
        </Stop>

        <section data-cover className={styles.team}>
          <Title>{team.title}</Title>
          <p className={styles.lede}>{team.body}</p>
          <a href={links.about}>Meet the team</a>
        </section>

        <Stop index={12} id="start" label="How we start" flowing>
          <Title>{start.title}</Title>
          <p className={styles.lede}>{start.body}</p>
          <ol className={styles.timeline}>
            {start.steps.map((s) => (
              <li key={s.name}><span>{s.when}</span><strong>{s.name}</strong><p>{s.detail}</p></li>
            ))}
          </ol>
          <p className={styles.note}>{start.needTitle}</p>
          <ul className={styles.checks}>{start.needs.map((n) => <li key={n}>{n}</li>)}</ul>
        </Stop>

        <section data-cover className={styles.panel}>
          <article className={styles.split}>
            <header className={styles.intro}>
              <Title>{pricing.title}</Title>
              <p className={styles.lede}>{pricing.body}</p>
              <Button label="Get your estimate" href={links.calculator} />
            </header>
            <Definitions items={pricing.points} />
          </article>
          <article id="faq" className={styles.split}>
            <header className={styles.intro}><Title>{faq.title}</Title></header>
            <section><Questions /></section>
          </article>
        </section>

        <Stop index={13} id="cta" label="Book a demo">
          <Title>{cta.title}</Title>
          <p className={styles.lede}>{cta.body}</p>
          <nav className={styles.actions} aria-label="Book a demo">
            <Button size="lg" variant="primary" label="Book a demo" href={links.demo} />
            <Button size="lg" label="Pick a time" href={links.calendar} />
          </nav>
          <ol className={styles.call} aria-label={nextSteps.title}>
            {nextSteps.items.map((s) => <li key={s.name}><strong>{s.name}</strong><p>{s.detail}</p></li>)}
          </ol>
        </Stop>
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
