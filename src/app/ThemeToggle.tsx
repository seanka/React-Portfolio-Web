import { Button } from "@/ui/Button";
import { MoonIcon, SunIcon } from "@/ui/icons";

import { setTheme, useTheme } from "./theme";

/** Names and shows what it will do: in dark, a sun and "Switch to light theme". */
export function ThemeToggle() {
  const next = useTheme() === "dark" ? "light" : "dark";
  return (
    <Button iconOnly aria-label={`Switch to ${next} theme`} onClick={() => setTheme(next)}>
      {next === "light" ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}
