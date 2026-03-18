export type Proficiency = "learning" | "familiar" | "expert";

export type Person = {
  id: string;
  name: string;
  role?: string;
};

export type Skill = {
  id: string;
  name: string;
  category?: string;
};

export type Connection = {
  id: string;
  personId: string;
  skillId: string;
  proficiency: Proficiency;
};

export type GraphState = {
  people: Person[];
  skills: Skill[];
  connections: Connection[];
};

export type SelectedEntity =
  | { type: "person"; id: string }
  | { type: "skill"; id: string }
  | { type: "edge"; id: string }
  | null;
