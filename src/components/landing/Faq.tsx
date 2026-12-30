"use client";

import { Collapsible, CollapsibleGroup } from "@astryxdesign/core/Collapsible";
import { Text } from "@astryxdesign/core/Text";
import { faq } from "@/content/landing";

export function Faq() {
  return (
    <CollapsibleGroup type="single" hasDividers density="spacious">
      {faq.items.map((item) => (
        <Collapsible key={item.q} value={item.q} defaultIsOpen={false} trigger={<Text type="large" weight="semibold">{item.q}</Text>}>
          <Text type="body" color="secondary">{item.a}</Text>
        </Collapsible>
      ))}
    </CollapsibleGroup>
  );
}
