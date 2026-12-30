"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { links, nav } from "@/content/landing";
import styles from "./landing.module.css";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className={styles.header} onKeyDown={(e) => e.key === "Escape" && close()}>
      <a href="#top" className={styles.wordmark} onClick={close}>
        Checkfirst
      </a>
      <nav id="site-nav" className={styles.nav} data-open={open} aria-label="Main">
        {nav.map((item) => (
          <a key={item.href} href={item.href} onClick={close}>
            {item.label}
          </a>
        ))}
        <a href={links.signIn}>Sign in</a>
      </nav>
      <Button size="sm" variant="primary" label="Book a demo" href={links.demo} />
      <span className={styles.menuToggle}>
        <Button
          size="sm"
          label={open ? "Close" : "Menu"}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        />
      </span>
    </header>
  );
}
