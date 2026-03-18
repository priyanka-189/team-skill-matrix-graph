"use client";

import { Badge, Flex, Text } from "@radix-ui/themes";
import { Handle, NodeProps, Position } from "reactflow";
import { GraphNodeData } from "@/lib/graph";

export function SkillNode({ data }: NodeProps<GraphNodeData>) {
  return (
    <div
      style={{
        minWidth: 200,
        borderRadius: 28,
        padding: 16,
        border: data.selected ? "2px solid var(--skill)" : "1px solid rgba(23, 100, 95, 0.18)",
        background: data.selected
          ? "linear-gradient(180deg, #f6fffe 0%, #e8fbf8 100%)"
          : "linear-gradient(180deg, #fffffe 0%, var(--skill-soft) 100%)",
        boxShadow: data.selected ? "0 18px 40px rgba(23, 100, 95, 0.2)" : "0 12px 28px rgba(42, 61, 59, 0.1)",
        opacity: data.dimmed ? 0.28 : 1,
        transform: data.selected ? "scale(1.02)" : "scale(1)",
        transition: "all 180ms ease",
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: "var(--skill)" }} />
      <Flex direction="column" gap="2" align="start">
        <Badge size="2" variant="soft" color="teal">
          {data.subtitle}
        </Badge>
        <Text size="4" weight="bold">
          {data.label}
        </Text>
        <Text size="2" color="gray">
          {data.count} teammates connected
        </Text>
      </Flex>
    </div>
  );
}
