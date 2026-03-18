import { Theme } from "@radix-ui/themes";
import { SkillMatrixApp } from "@/components/skill-matrix-app";

export default function Home() {
  return (
    <Theme
      appearance="light"
      accentColor="amber"
      grayColor="sand"
      radius="large"
      scaling="100%"
    >
      <SkillMatrixApp />
    </Theme>
  );
}
