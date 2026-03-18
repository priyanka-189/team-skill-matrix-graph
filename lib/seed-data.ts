import { Connection, GraphState, Person, Proficiency, Skill } from "@/lib/types";

const PEOPLE_CSV = `id,name,role
p1,Alice,Frontend Engineer
p2,Bob,Full-Stack Engineer
p3,Carol,Backend Engineer
p4,Dan,Designer
p5,Eva,DevOps Engineer`;

const SKILLS_CSV = `id,name,category
s1,React,Frontend
s2,TypeScript,Frontend
s3,Node.js,Backend
s4,PostgreSQL,Backend
s5,Docker,DevOps
s6,Figma,Design
s7,CSS,Frontend
s8,GraphQL,Backend
s9,CI/CD,DevOps
s10,Next.js,Frontend`;

const CONNECTIONS_CSV = `person_id,skill_id,proficiency
p1,s1,expert
p1,s2,expert
p1,s10,familiar
p1,s7,familiar
p1,s6,learning
p2,s1,familiar
p2,s3,expert
p2,s2,familiar
p2,s4,learning
p2,s10,expert
p3,s3,expert
p3,s4,expert
p3,s8,expert
p3,s5,familiar
p3,s2,learning
p4,s6,expert
p4,s7,familiar
p4,s1,learning
p5,s5,expert
p5,s9,expert
p5,s3,familiar
p5,s4,familiar`;

function parseCsvRows(csv: string): string[][] {
  return csv
    .trim()
    .split("\n")
    .map((line) => line.split(",").map((cell) => cell.trim()));
}

function parsePeople(): Person[] {
  const [, ...rows] = parseCsvRows(PEOPLE_CSV);

  return rows.map(([id, name, role]) => ({
    id,
    name,
    role,
  }));
}

function parseSkills(): Skill[] {
  const [, ...rows] = parseCsvRows(SKILLS_CSV);

  return rows.map(([id, name, category]) => ({
    id,
    name,
    category,
  }));
}

function parseConnections(): Connection[] {
  const [, ...rows] = parseCsvRows(CONNECTIONS_CSV);

  return rows.map(([personId, skillId, proficiency]) => ({
    id: `${personId}-${skillId}`,
    personId,
    skillId,
    proficiency: proficiency as Proficiency,
  }));
}

export function getSeedGraphState(): GraphState {
  return {
    people: parsePeople(),
    skills: parseSkills(),
    connections: parseConnections(),
  };
}
