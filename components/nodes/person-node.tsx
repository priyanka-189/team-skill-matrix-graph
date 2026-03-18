"use client";

import { Badge, Flex, Text } from "@radix-ui/themes";
import { Handle, NodeProps, Position } from "reactflow";
import { GraphNodeData } from "@/lib/graph";

export function PersonNode({ data }: NodeProps<GraphNodeData>) {
  return (
    <div
      style={{
        minWidth: 220,
        borderRadius: 22,
        padding: 16,
        border: data.selected ? "2px solid var(--person)" : "1px solid rgba(201, 106, 43, 0.18)",
        background: data.selected
          ? "linear-gradient(180deg, #fff8f0 0%, #fff1e3 100%)"
          : "linear-gradient(180deg, #fffdf8 0%, var(--person-soft) 100%)",
        boxShadow: data.selected ? "0 18px 40px rgba(201, 106, 43, 0.22)" : "0 12px 28px rgba(74, 52, 25, 0.12)",
        opacity: data.dimmed ? 0.28 : 1,
        transform: data.selected ? "translateY(-2px)" : "translateY(0)",
        transition: "all 180ms ease",
      }}
    >
      <Handle type="source" position={Position.Right} style={{ background: "var(--person)" }} />
      <Flex justify="between" align="start" gap="3">
        <div>
          <Text size="4" weight="bold">
            {data.label}
          </Text>
          <Text as="div" size="2" color="gray">
            {data.subtitle}
          </Text>
        </div>
        <Badge size="2" variant="soft" color="orange">
          {data.count} skills
        </Badge>
      </Flex>
    </div>
  );
}
