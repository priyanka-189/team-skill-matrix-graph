"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Grid,
  Heading,
  Select,
  Separator,
  Text,
  TextField,
} from "@radix-ui/themes";
import {
  Background,
  Controls,
  MiniMap,
  NodeMouseHandler,
  ReactFlow,
} from "reactflow";
import { Pencil, Plus, Trash2, UserRound, Wrench } from "lucide-react";
import { PersonNode } from "@/components/nodes/person-node";
import { SkillNode } from "@/components/nodes/skill-node";
import {
  buildFlowGraph,
  createId,
  getPersonById,
  getSkillById,
  proficiencyColorMap,
} from "@/lib/graph";
import { loadGraphState, saveGraphState } from "@/lib/storage";
import { GraphState, Proficiency, SelectedEntity } from "@/lib/types";

const nodeTypes = {
  personNode: PersonNode,
  skillNode: SkillNode,
};

type PersonForm = {
  name: string;
  role: string;
};

type SkillForm = {
  name: string;
  category: string;
};

type ConnectionForm = {
  personId: string;
  skillId: string;
  proficiency: Proficiency;
};

const emptyPersonForm: PersonForm = { name: "", role: "" };
const emptySkillForm: SkillForm = { name: "", category: "" };
const emptyConnectionForm: ConnectionForm = {
  personId: "",
  skillId: "",
  proficiency: "familiar",
};

function SummaryCard({
  title,
  value,
  helper,
}: {
  title: string;
  value: string;
  helper: string;
}) {
  return (
    <Card size="2" style={{ background: "var(--surface-strong)", boxShadow: "var(--shadow)" }}>
      <Flex direction="column" gap="2">
        <Text size="2" color="gray">
          {title}
        </Text>
        <Heading size="6">{value}</Heading>
        <Text size="2" color="gray">
          {helper}
        </Text>
      </Flex>
    </Card>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <Text as="label" size="2" weight="medium">
      {children}
    </Text>
  );
}

function proficiencyOptions() {
  return [
    { label: "Learning", value: "learning" },
    { label: "Familiar", value: "familiar" },
    { label: "Expert", value: "expert" },
  ] as const;
}

export function SkillMatrixApp() {
  const [graph, setGraph] = useState<GraphState>({ people: [], skills: [], connections: [] });
  const [selected, setSelected] = useState<SelectedEntity>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [personForm, setPersonForm] = useState<PersonForm>(emptyPersonForm);
  const [skillForm, setSkillForm] = useState<SkillForm>(emptySkillForm);
  const [connectionForm, setConnectionForm] = useState<ConnectionForm>(emptyConnectionForm);

  useEffect(() => {
    const initial = loadGraphState();
    setGraph(initial);
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    saveGraphState(graph);
  }, [graph, isHydrated]);

  const flowGraph = useMemo(() => buildFlowGraph(graph, selected), [graph, selected]);

  const selectedPerson = selected?.type === "person" ? getPersonById(graph.people, selected.id) : null;
  const selectedSkill = selected?.type === "skill" ? getSkillById(graph.skills, selected.id) : null;
  const selectedEdge = selected?.type === "edge"
    ? graph.connections.find((edge) => edge.id === selected.id) ?? null
    : null;

  const personConnections = useMemo(() => {
    if (!selectedPerson) {
      return [];
    }

    return graph.connections
      .filter((connection) => connection.personId === selectedPerson.id)
      .map((connection) => ({
        ...connection,
        skill: getSkillById(graph.skills, connection.skillId),
      }))
      .filter((item) => item.skill);
  }, [graph.connections, graph.skills, selectedPerson]);

  const skillConnections = useMemo(() => {
    if (!selectedSkill) {
      return [];
    }

    return graph.connections
      .filter((connection) => connection.skillId === selectedSkill.id)
      .map((connection) => ({
        ...connection,
        person: getPersonById(graph.people, connection.personId),
      }))
      .filter((item) => item.person);
  }, [graph.connections, graph.people, selectedSkill]);

  const summary = useMemo(() => {
    const skillCounts = graph.skills.map((skill) => ({
      skill,
      count: graph.connections.filter((connection) => connection.skillId === skill.id).length,
    }));

    const sortedCounts = [...skillCounts].sort((a, b) => b.count - a.count);
    const mostCommon = sortedCounts[0];
    const gaps = skillCounts.filter((item) => item.count <= 1);
    const overlap = graph.people
      .map((person) => ({
        person,
        count: graph.connections.filter((connection) => connection.personId === person.id).length,
      }))
      .sort((a, b) => b.count - a.count)[0];

    return {
      mostCommon: mostCommon ? `${mostCommon.skill.name} (${mostCommon.count})` : "None yet",
      gaps: gaps.length ? gaps.map((item) => item.skill.name).join(", ") : "No single-owner skills",
      overlap: overlap ? `${overlap.person.name} (${overlap.count} skills)` : "Nobody yet",
    };
  }, [graph.connections, graph.people, graph.skills]);

  const handleNodeClick: NodeMouseHandler = (_, node) => {
    if (graph.people.some((person) => person.id === node.id)) {
      setSelected({ type: "person", id: node.id });
      return;
    }

    if (graph.skills.some((skill) => skill.id === node.id)) {
      setSelected({ type: "skill", id: node.id });
    }
  };

  function updateGraph(updater: (current: GraphState) => GraphState) {
    setGraph((current) => updater(current));
  }

  function handleAddPerson() {
    const name = personForm.name.trim();

    if (!name) {
      return;
    }

    const id = createId("person");
    updateGraph((current) => ({
      ...current,
      people: [
        ...current.people,
        {
          id,
          name,
          role: personForm.role.trim() || undefined,
        },
      ],
    }));
    setPersonForm(emptyPersonForm);
    setSelected({ type: "person", id });
  }

  function handleAddSkill() {
    const name = skillForm.name.trim();

    if (!name) {
      return;
    }

    const id = createId("skill");
    updateGraph((current) => ({
      ...current,
      skills: [
        ...current.skills,
        {
          id,
          name,
          category: skillForm.category.trim() || undefined,
        },
      ],
    }));
    setSkillForm(emptySkillForm);
    setSelected({ type: "skill", id });
  }

  function handleAddConnection() {
    if (!connectionForm.personId || !connectionForm.skillId) {
      return;
    }

    const id = `${connectionForm.personId}-${connectionForm.skillId}`;
    const exists = graph.connections.some((connection) => connection.id === id);

    updateGraph((current) => ({
      ...current,
      connections: exists
        ? current.connections.map((connection) =>
            connection.id === id
              ? { ...connection, proficiency: connectionForm.proficiency }
              : connection,
          )
        : [
            ...current.connections,
            {
              id,
              personId: connectionForm.personId,
              skillId: connectionForm.skillId,
              proficiency: connectionForm.proficiency,
            },
          ],
    }));
    setConnectionForm(emptyConnectionForm);
    setSelected({ type: "edge", id });
  }

  function updatePerson(id: string, changes: Partial<GraphState["people"][number]>) {
    updateGraph((current) => ({
      ...current,
      people: current.people.map((person) => (person.id === id ? { ...person, ...changes } : person)),
    }));
  }

  function updateSkill(id: string, changes: Partial<GraphState["skills"][number]>) {
    updateGraph((current) => ({
      ...current,
      skills: current.skills.map((skill) => (skill.id === id ? { ...skill, ...changes } : skill)),
    }));
  }

  function deletePerson(id: string) {
    updateGraph((current) => ({
      people: current.people.filter((person) => person.id !== id),
      skills: current.skills,
      connections: current.connections.filter((connection) => connection.personId !== id),
    }));
    setSelected(null);
  }

  function deleteSkill(id: string) {
    updateGraph((current) => ({
      people: current.people,
      skills: current.skills.filter((skill) => skill.id !== id),
      connections: current.connections.filter((connection) => connection.skillId !== id),
    }));
    setSelected(null);
  }

  function deleteConnection(id: string) {
    updateGraph((current) => ({
      ...current,
      connections: current.connections.filter((connection) => connection.id !== id),
    }));
    setSelected(null);
  }

  function renderDetailPanel() {
    if (selectedPerson) {
      return (
        <Flex direction="column" gap="4">
          <Flex justify="between" align="center">
            <Heading size="5">{selectedPerson.name}</Heading>
            <Badge color="orange" variant="soft">
              Person
            </Badge>
          </Flex>
          <Grid columns="2" gap="3">
            <Box>
              <FieldLabel>Name</FieldLabel>
              <TextField.Root
                value={selectedPerson.name}
                onChange={(event) => updatePerson(selectedPerson.id, { name: event.target.value })}
              />
            </Box>
            <Box>
              <FieldLabel>Role</FieldLabel>
              <TextField.Root
                value={selectedPerson.role ?? ""}
                onChange={(event) => updatePerson(selectedPerson.id, { role: event.target.value })}
              />
            </Box>
          </Grid>
          <Separator size="4" />
          <Flex direction="column" gap="3">
            <Text size="2" weight="bold">
              Skills
            </Text>
            {personConnections.length ? (
              personConnections.map((connection) => (
                <Card key={connection.id} size="1">
                  <Flex justify="between" align="center" gap="3">
                    <div>
                      <Text weight="medium">{connection.skill?.name}</Text>
                      <Text as="div" size="2" color="gray">
                        {connection.skill?.category || "Uncategorized"}
                      </Text>
                    </div>
                    <Badge
                      variant="solid"
                      style={{
                        backgroundColor: proficiencyColorMap[connection.proficiency],
                        textTransform: "capitalize",
                      }}
                    >
                      {connection.proficiency}
                    </Badge>
                  </Flex>
                </Card>
              ))
            ) : (
              <Text size="2" color="gray">
                No skills connected yet.
              </Text>
            )}
          </Flex>
          <Button color="red" variant="soft" onClick={() => deletePerson(selectedPerson.id)}>
            <Trash2 size={16} />
            Delete person
          </Button>
        </Flex>
      );
    }

    if (selectedSkill) {
      return (
        <Flex direction="column" gap="4">
          <Flex justify="between" align="center">
            <Heading size="5">{selectedSkill.name}</Heading>
            <Badge color="teal" variant="soft">
              Skill
            </Badge>
          </Flex>
          <Grid columns="2" gap="3">
            <Box>
              <FieldLabel>Name</FieldLabel>
              <TextField.Root
                value={selectedSkill.name}
                onChange={(event) => updateSkill(selectedSkill.id, { name: event.target.value })}
              />
            </Box>
            <Box>
              <FieldLabel>Category</FieldLabel>
              <TextField.Root
                value={selectedSkill.category ?? ""}
                onChange={(event) => updateSkill(selectedSkill.id, { category: event.target.value })}
              />
            </Box>
          </Grid>
          <Separator size="4" />
          <Flex direction="column" gap="3">
            <Text size="2" weight="bold">
              Team members
            </Text>
            {skillConnections.length ? (
              skillConnections.map((connection) => (
                <Card key={connection.id} size="1">
                  <Flex justify="between" align="center" gap="3">
                    <div>
                      <Text weight="medium">{connection.person?.name}</Text>
                      <Text as="div" size="2" color="gray">
                        {connection.person?.role || "Role not set"}
                      </Text>
                    </div>
                    <Badge
                      variant="solid"
                      style={{
                        backgroundColor: proficiencyColorMap[connection.proficiency],
                        textTransform: "capitalize",
                      }}
                    >
                      {connection.proficiency}
                    </Badge>
                  </Flex>
                </Card>
              ))
            ) : (
              <Text size="2" color="gray">
                Nobody has this skill yet.
              </Text>
            )}
          </Flex>
          <Button color="red" variant="soft" onClick={() => deleteSkill(selectedSkill.id)}>
            <Trash2 size={16} />
            Delete skill
          </Button>
        </Flex>
      );
    }

    if (selectedEdge) {
      const person = getPersonById(graph.people, selectedEdge.personId);
      const skill = getSkillById(graph.skills, selectedEdge.skillId);

      return (
        <Flex direction="column" gap="4">
          <Flex justify="between" align="center">
            <Heading size="5">Connection</Heading>
            <Badge variant="soft">Edge</Badge>
          </Flex>
          <Card size="2">
            <Flex direction="column" gap="2">
              <Text weight="medium">
                {person?.name} → {skill?.name}
              </Text>
              <Text size="2" color="gray">
                Adjust or remove this relationship.
              </Text>
            </Flex>
          </Card>
          <Box>
            <FieldLabel>Proficiency</FieldLabel>
            <Select.Root
              value={selectedEdge.proficiency}
              onValueChange={(value) =>
                updateGraph((current) => ({
                  ...current,
                  connections: current.connections.map((connection) =>
                    connection.id === selectedEdge.id
                      ? { ...connection, proficiency: value as Proficiency }
                      : connection,
                  ),
                }))
              }
            >
              <Select.Trigger />
              <Select.Content>
                {proficiencyOptions().map((option) => (
                  <Select.Item key={option.value} value={option.value}>
                    {option.label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          </Box>
          <Button color="red" variant="soft" onClick={() => deleteConnection(selectedEdge.id)}>
            <Trash2 size={16} />
            Delete connection
          </Button>
        </Flex>
      );
    }

    return (
      <Flex direction="column" gap="3">
        <Heading size="5">Detail panel</Heading>
        <Text size="2" color="gray">
          Select a person, skill, or edge to inspect and edit it. Person selections spotlight only their
          skills, and skill selections spotlight everyone who has that skill.
        </Text>
      </Flex>
    );
  }

  return (
    <Box p={{ initial: "4", md: "6" }} style={{ minHeight: "100vh" }}>
      <Flex direction="column" gap="5">
        <Flex direction={{ initial: "column", md: "row" }} justify="between" gap="4" align="start">
          <Box style={{ maxWidth: 760 }}>
            <Badge color="amber" variant="solid" radius="full">
              Team Skill Matrix
            </Badge>
            <Heading size="8" mt="3">
              See team strengths, overlaps, and gaps at a glance.
            </Heading>
            <Text size="3" color="gray" mt="2">
              People and skills are split into distinct node types, with colored proficiency links and a
              detail panel for quick editing.
            </Text>
          </Box>
          <Card size="2" style={{ background: "var(--surface-strong)", boxShadow: "var(--shadow)" }}>
            <Flex direction="column" gap="2">
              <Text size="2" weight="bold">
                Legend
              </Text>
              <Text size="2">
                <span style={{ color: "var(--person)", fontWeight: 700 }}>Person</span> nodes track team members.
              </Text>
              <Text size="2">
                <span style={{ color: "var(--skill)", fontWeight: 700 }}>Skill</span> nodes track capabilities.
              </Text>
              <Text size="2">
                Edge colors map to <strong>learning</strong>, <strong>familiar</strong>, and <strong>expert</strong>.
              </Text>
            </Flex>
          </Card>
        </Flex>

        <Grid columns={{ initial: "1", md: "3" }} gap="4">
          <SummaryCard title="Most Common Skill" value={summary.mostCommon} helper="Best-covered capability" />
          <SummaryCard title="Single-owner Skills" value={summary.gaps} helper="Useful for spotting risk" />
          <SummaryCard title="Broadest Coverage" value={summary.overlap} helper="Largest current span" />
        </Grid>

        <Grid columns={{ initial: "1", xl: "340px minmax(0, 1fr) 340px" }} gap="4">
          <Flex direction="column" gap="4">
            <Card size="3" style={{ background: "var(--surface)", boxShadow: "var(--shadow)" }}>
              <Flex direction="column" gap="3">
                <Flex align="center" gap="2">
                  <UserRound size={18} />
                  <Heading size="4">Add Person</Heading>
                </Flex>
                <Box>
                  <FieldLabel>Name</FieldLabel>
                  <TextField.Root
                    placeholder="Maya"
                    value={personForm.name}
                    onChange={(event) => setPersonForm((current) => ({ ...current, name: event.target.value }))}
                  />
                </Box>
                <Box>
                  <FieldLabel>Role</FieldLabel>
                  <TextField.Root
                    placeholder="Data Engineer"
                    value={personForm.role}
                    onChange={(event) => setPersonForm((current) => ({ ...current, role: event.target.value }))}
                  />
                </Box>
                <Button onClick={handleAddPerson}>
                  <Plus size={16} />
                  Add person
                </Button>
              </Flex>
            </Card>

            <Card size="3" style={{ background: "var(--surface)", boxShadow: "var(--shadow)" }}>
              <Flex direction="column" gap="3">
                <Flex align="center" gap="2">
                  <Wrench size={18} />
                  <Heading size="4">Add Skill</Heading>
                </Flex>
                <Box>
                  <FieldLabel>Name</FieldLabel>
                  <TextField.Root
                    placeholder="Kubernetes"
                    value={skillForm.name}
                    onChange={(event) => setSkillForm((current) => ({ ...current, name: event.target.value }))}
                  />
                </Box>
                <Box>
                  <FieldLabel>Category</FieldLabel>
                  <TextField.Root
                    placeholder="DevOps"
                    value={skillForm.category}
                    onChange={(event) =>
                      setSkillForm((current) => ({ ...current, category: event.target.value }))
                    }
                  />
                </Box>
                <Button color="teal" onClick={handleAddSkill}>
                  <Plus size={16} />
                  Add skill
                </Button>
              </Flex>
            </Card>

            <Card size="3" style={{ background: "var(--surface)", boxShadow: "var(--shadow)" }}>
              <Flex direction="column" gap="3">
                <Flex align="center" gap="2">
                  <Pencil size={18} />
                  <Heading size="4">Add Connection</Heading>
                </Flex>
                <Box>
                  <FieldLabel>Person</FieldLabel>
                  <Select.Root
                    value={connectionForm.personId}
                    onValueChange={(value) =>
                      setConnectionForm((current) => ({ ...current, personId: value }))
                    }
                  >
                    <Select.Trigger placeholder="Choose person" />
                    <Select.Content>
                      {graph.people.map((person) => (
                        <Select.Item key={person.id} value={person.id}>
                          {person.name}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>
                </Box>
                <Box>
                  <FieldLabel>Skill</FieldLabel>
                  <Select.Root
                    value={connectionForm.skillId}
                    onValueChange={(value) =>
                      setConnectionForm((current) => ({ ...current, skillId: value }))
                    }
                  >
                    <Select.Trigger placeholder="Choose skill" />
                    <Select.Content>
                      {graph.skills.map((skill) => (
                        <Select.Item key={skill.id} value={skill.id}>
                          {skill.name}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>
                </Box>
                <Box>
                  <FieldLabel>Proficiency</FieldLabel>
                  <Select.Root
                    value={connectionForm.proficiency}
                    onValueChange={(value) =>
                      setConnectionForm((current) => ({
                        ...current,
                        proficiency: value as Proficiency,
                      }))
                    }
                  >
                    <Select.Trigger />
                    <Select.Content>
                      {proficiencyOptions().map((option) => (
                        <Select.Item key={option.value} value={option.value}>
                          {option.label}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>
                </Box>
                <Button variant="solid" color="amber" onClick={handleAddConnection}>
                  <Plus size={16} />
                  Save connection
                </Button>
              </Flex>
            </Card>
          </Flex>

          <Card
            size="3"
            style={{
              minHeight: 760,
              background: "linear-gradient(180deg, rgba(255,255,255,0.8), rgba(255,249,240,0.92))",
              boxShadow: "var(--shadow)",
              overflow: "hidden",
            }}
          >
            <Box style={{ height: "100%", minHeight: 700 }}>
              <ReactFlow
                fitView
                nodes={flowGraph.nodes}
                edges={flowGraph.edges}
                nodeTypes={nodeTypes}
                onNodeClick={handleNodeClick}
                onEdgeClick={(_, edge) => setSelected({ type: "edge", id: edge.id })}
                onPaneClick={() => setSelected(null)}
                nodesDraggable={false}
                nodesConnectable={false}
                elementsSelectable
                fitViewOptions={{ padding: 0.22 }}
                defaultEdgeOptions={{ interactionWidth: 36 }}
              >
                <Background color="rgba(115, 91, 56, 0.08)" gap={24} />
                <MiniMap
                  pannable
                  zoomable
                  style={{ background: "rgba(255, 251, 245, 0.92)" }}
                  nodeColor={(node) => (node.type === "personNode" ? "#c96a2b" : "#17645f")}
                />
                <Controls />
              </ReactFlow>
            </Box>
          </Card>

          <Card size="3" style={{ background: "var(--surface)", boxShadow: "var(--shadow)" }}>
            {renderDetailPanel()}
          </Card>
        </Grid>
      </Flex>
    </Box>
  );
}
