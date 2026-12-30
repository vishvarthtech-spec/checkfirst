import type { CSSProperties, ReactNode } from "react";
import {
  auditors, caption, chasing, days, drafted, makingRoom, matching, optimising, replanned, sheet, type Booking,
} from "@/content/workflow";
import styles from "./workflow.module.css";

type Stat = { value: string; label: string };

/** Order in which a part appears as the step scrolls. */
const order = (i: number) => ({ "--i": i }) as CSSProperties;

function Window({ title, stats, children }: { title: string; stats: Stat[]; children: ReactNode }) {
  return (
    <figure className={styles.stage}>
      <section className={styles.window} aria-label={title}>
        <header className={styles.bar}>
          <i /><i /><i />
          <strong>{title}</strong>
        </header>
        <section className={styles.screen}>{children}</section>
        <ul className={styles.stats}>
          {stats.map((s) => <li key={s.label}><strong>{s.value}</strong> {s.label}</li>)}
        </ul>
      </section>
      <figcaption>{caption} <a href="#industries">Skip the walkthrough</a></figcaption>
    </figure>
  );
}

function Sheet() {
  const flagAt = (row: number, col: number) => sheet.flags.findIndex((f) => f.row === row && f.col === col);
  const cell = (text: string, row: number, col: number) => {
    const n = flagAt(row, col);
    const flag = sheet.flags[n];
    const Tag = row < 0 ? "th" : "td";
    return (
      <Tag key={col} scope={row < 0 ? "col" : undefined} data-flag={flag ? true : undefined} style={flag && order(n)}>
        <span className={styles.value}>{text}</span>
        {flag?.note && <mark>{flag.note}</mark>}
      </Tag>
    );
  };
  return (
    <Window title={sheet.file} stats={sheet.stats}>
      <table className={styles.sheet}>
        <thead><tr>{sheet.columns.map((c, i) => cell(c, -1, i))}</tr></thead>
        <tbody>
          {sheet.rows.map((r, y) => <tr key={r[0]}>{r.map((v, x) => cell(v, y, x))}</tr>)}
        </tbody>
      </table>
    </Window>
  );
}

function Matching() {
  return (
    <Window title={matching.window} stats={matching.stats}>
      <p className={styles.lead}>{matching.job}</p>
      <ul className={styles.needs}>{matching.needs.map((n) => <li key={n}>{n}</li>)}</ul>
      <ol className={styles.people}>
        {matching.people.map((p, i) => (
          <li key={p.name} data-ok={p.ok} style={order(i)}>
            <span><strong>{p.name}</strong>{p.place}</span>
            <span>{p.skill}</span>
            <em>{p.result}</em>
          </li>
        ))}
      </ol>
    </Window>
  );
}

const meaning = { good: "on track", warn: "to check", bad: "rule break", moved: "moved here", left: "moved away" };
const mark = { good: "✓", warn: "!", bad: "✕", moved: "→", left: "" };

function Schedule({ data }: {
  data: { window: string; bookings: Booking[]; notes: { state: string; text: string }[]; stats: Stat[]; away?: { row: number; days: number[] } };
}) {
  return (
    <Window title={data.window} stats={data.stats}>
      <table className={styles.schedule}>
        <thead>
          <tr><th scope="col">Auditor</th>{days.map((d) => <th key={d} scope="col">{d}</th>)}</tr>
        </thead>
        <tbody>
          {auditors.map((name, row) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {days.map((d, day) => {
                const b = data.bookings.find((x) => x.row === row && x.day === day);
                const away = data.away?.row === row && data.away.days.includes(day);
                return (
                  <td key={d} data-away={away || undefined}>
                    {b && (
                      <span data-state={b.state} title={meaning[b.state]} style={order(b.state === "moved" ? 7 : day)}>
                        {b.job} <b aria-label={meaning[b.state]}>{mark[b.state]}</b>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.notes}>
        {data.notes.map((n, i) => <li key={n.text} data-state={n.state} style={order(6 + i)}>{n.text}</li>)}
      </ul>
    </Window>
  );
}

function Chasing() {
  const kind = (d: number) =>
    d === chasing.booked ? "booked" : chasing.preferred.includes(d) ? "preferred" : chasing.excluded.includes(d) ? "excluded" : undefined;
  return (
    <Window title={chasing.window} stats={chasing.stats}>
      <section className={styles.chase}>
        <ol className={styles.log}>
          {chasing.log.map((l, i) => (
            <li key={l.text} data-by={l.by} style={order(i * 1.4)}>
              <span>{l.when}, {l.by}</span>
              <strong>{l.text}</strong>
            </li>
          ))}
        </ol>
        <section>
          <p className={styles.lead}>{chasing.month}</p>
          <ol className={styles.month}>
            {Array.from({ length: chasing.length }, (_, i) => (
              <li
                key={i}
                data-kind={kind(i + 1)}
                style={{ ...order(kind(i + 1) === "booked" ? 7 : kind(i + 1) ? 5 : 0), gridColumnStart: i === 0 ? chasing.offset + 1 : undefined }}
              >
                {i + 1}
              </li>
            ))}
          </ol>
          <ul className={styles.key}>
            <li data-kind="excluded">Excluded</li><li data-kind="preferred">Preferred</li><li data-kind="booked">Booked</li>
          </ul>
        </section>
      </section>
    </Window>
  );
}

function MakingRoom() {
  return (
    <Window title={makingRoom.window} stats={makingRoom.stats}>
      <p className={styles.lead}>{makingRoom.ask}</p>
      <ol className={styles.moves}>
        {makingRoom.moves.map((m, i) => (
          <li key={m.job} style={order(1 + i * 2)}>
            <strong>{m.job}</strong>
            <span><del>{m.from}</del> <b aria-label="moves to">→</b> <ins>{m.to}</ins></span>
            <em>{m.why}</em>
          </li>
        ))}
      </ol>
      <p className={styles.sub}>Other options</p>
      <ul className={styles.options}>{makingRoom.others.map((o, i) => <li key={o} style={order(5 + i)}>{o}</li>)}</ul>
    </Window>
  );
}

function Optimising() {
  return (
    <Window title={optimising.window} stats={optimising.stats}>
      <dl className={styles.sum}>
        {optimising.sum.map((s, i) => <section key={s.label} style={order(i * 1.5)}><dt>{s.label}</dt><dd>{s.value}</dd></section>)}
      </dl>
      <ol className={styles.ideas}>
        {optimising.ideas.map((s, i) => <li key={s.name} style={order(4 + i)}><strong>{s.name}</strong><span>{s.detail}</span></li>)}
      </ol>
    </Window>
  );
}

/** The product window for a workflow step, keyed by chapter id. */
export function WorkflowWindow({ id }: { id: string }) {
  switch (id) {
    case "today": return <Sheet />;
    case "match": return <Matching />;
    case "plan": return <Schedule data={drafted} />;
    case "chase": return <Chasing />;
    case "make-room": return <MakingRoom />;
    case "change": return <Schedule data={replanned} />;
    case "optimise": return <Optimising />;
    default: return null;
  }
}

/** Seven dots that show, and jump between, the workflow steps. */
export function StepRail({ steps, current }: { steps: { id: string; name: string }[]; current: number }) {
  return (
    <nav className={styles.rail} aria-label="Workflow steps">
      {steps.map((s, i) => (
        <a key={s.id} href={`#${s.id}`} aria-label={`Step ${i + 1}: ${s.name}`} aria-current={i === current ? "step" : undefined} />
      ))}
    </nav>
  );
}
