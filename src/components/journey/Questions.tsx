"use client";

import { Collapsible, CollapsibleGroup } from "@astryxdesign/core/Collapsible";
import { Text } from "@astryxdesign/core/Text";
import { questions } from "@/content/journey";

export function Questions() {
  return (
    <CollapsibleGroup type="single" hasDividers density="spacious">
      {questions.map((item) => (
        <Collapsible key={item.q} value={item.q} defaultIsOpen={false} trigger={<Text type="large" weight="semibold">{item.q}</Text>}>
          <Text type="body" color="secondary">{item.a}</Text>
        </Collapsible>
      ))}
    </CollapsibleGroup>
  );
}
