import { MarkerType, type Edge, type Node } from "reactflow";
import { Connection, GraphState, Person, Proficiency, SelectedEntity, Skill } from "@/lib/types";

export type GraphNodeData = {
  label: string;
  subtitle?: string;
  count?: number;
  selected?: boolean;
  dimmed?: boolean;
};

export const proficiencyColorMap: Record<Proficiency, string> = {
  learning: "var(--learning)",
  familiar: "var(--familiar)",
  expert: "var(--expert)",
};

export function createId(prefix: "person" | "skill") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getConnectedSkillIds(personId: string, connections: Connection[]) {
  return new Set(
    connections.filter((item) => item.personId === personId).map((item) => item.skillId),
  );
}

export function getConnectedPersonIds(skillId: string, connections: Connection[]) {
  return new Set(
    connections.filter((item) => item.skillId === skillId).map((item) => item.personId),
  );
}

function buildPositions(people: Person[], skills: Skill[]) {
  const personPositions = people.map((person, index) => ({
    id: person.id,
    x: 60,
    y: 70 + index * 132,
  }));

  const skillColumns = 2;
  const skillPositions = skills.map((skill, index) => ({
    id: skill.id,
    x: 520 + (index % skillColumns) * 240,
    y: 50 + Math.floor(index / skillColumns) * 122,
  }));

  return {
    people: new Map(personPositions.map((item) => [item.id, item])),
    skills: new Map(skillPositions.map((item) => [item.id, item])),
  };
}

function isDimmed(
  entityType: "person" | "skill" | "edge",
  entityId: string,
  selected: SelectedEntity,
  graph: GraphState,
) {
  if (!selected) {
    return false;
  }

  if (selected.type === "person") {
    const connectedSkills = getConnectedSkillIds(selected.id, graph.connections);

    if (entityType === "person") {
      return entityId !== selected.id;
    }

    if (entityType === "skill") {
      return !connectedSkills.has(entityId);
    }

    const edge = graph.connections.find((item) => item.id === entityId);
    return !edge || edge.personId !== selected.id;
  }

  if (selected.type === "skill") {
    const connectedPeople = getConnectedPersonIds(selected.id, graph.connections);

    if (entityType === "skill") {
      return entityId !== selected.id;
    }

    if (entityType === "person") {
      return !connectedPeople.has(entityId);
    }

    const edge = graph.connections.find((item) => item.id === entityId);
    return !edge || edge.skillId !== selected.id;
  }

  if (selected.type === "edge") {
    return entityId !== selected.id;
  }

  return false;
}

export function buildFlowGraph(
  graph: GraphState,
  selected: SelectedEntity,
): { nodes: Node<GraphNodeData>[]; edges: Edge[] } {
  const positions = buildPositions(graph.people, graph.skills);

  const nodes: Node<GraphNodeData>[] = [
    ...graph.people.map((person) => {
      const skillCount = graph.connections.filter((item) => item.personId === person.id).length;
      const dimmed = isDimmed("person", person.id, selected, graph);

      return {
        id: person.id,
        type: "personNode",
        position: positions.people.get(person.id) ?? { x: 0, y: 0 },
        data: {
          label: person.name,
          subtitle: person.role || "Role not set",
          count: skillCount,
          selected: selected?.type === "person" && selected.id === person.id,
          dimmed,
        },
      };
    }),
    ...graph.skills.map((skill) => {
      const peopleCount = graph.connections.filter((item) => item.skillId === skill.id).length;
      const dimmed = isDimmed("skill", skill.id, selected, graph);

      return {
        id: skill.id,
        type: "skillNode",
        position: positions.skills.get(skill.id) ?? { x: 0, y: 0 },
        data: {
          label: skill.name,
          subtitle: skill.category || "Category not set",
          count: peopleCount,
          selected: selected?.type === "skill" && selected.id === skill.id,
          dimmed,
        },
      };
    }),
  ];

  const edges: Edge[] = graph.connections.map((connection) => {
    const dimmed = isDimmed("edge", connection.id, selected, graph);

    return {
      id: connection.id,
      source: connection.personId,
      target: connection.skillId,
      label: connection.proficiency,
      type: "smoothstep",
      animated: !dimmed && connection.proficiency === "expert",
      markerEnd: {
        type: MarkerType.ArrowClosed,
      },
      style: {
        stroke: proficiencyColorMap[connection.proficiency],
        strokeWidth: selected?.type === "edge" && selected.id === connection.id ? 4 : 3,
        opacity: dimmed ? 0.18 : 0.94,
      },
      labelStyle: {
        fill: dimmed ? "#a69985" : "#4d3b23",
        fontWeight: 700,
        textTransform: "capitalize",
      },
      labelBgPadding: [8, 4],
      labelBgBorderRadius: 999,
      labelBgStyle: {
        fill: dimmed ? "rgba(255,255,255,0.65)" : "rgba(255,251,244,0.95)",
      },
      data: {
        proficiency: connection.proficiency,
      },
    };
  });

  return { nodes, edges };
}

export function getPersonById(people: Person[], id: string) {
  return people.find((person) => person.id === id) ?? null;
}

export function getSkillById(skills: Skill[], id: string) {
  return skills.find((skill) => skill.id === id) ?? null;
}
