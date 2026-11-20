import { SAMPLE_CAPY } from "./sample.capy";
import exampleCapy from "../../../examples/example.capy?raw";
import crashCapy from "../../../examples/crash.capy?raw";
import ansiCodesCapy from "../../../examples/ansi_codes.capy?raw";

export type PlaygroundExample = {
  id: string;
  label: string;
  source: string;
};

export const DEFAULT_EXAMPLE_ID = "default";

export const PLAYGROUND_EXAMPLES: readonly PlaygroundExample[] = [
  {
    id: DEFAULT_EXAMPLE_ID,
    label: "Hello World",
    source: SAMPLE_CAPY,
  },
  {
    id: "example",
    label: "Language showcase",
    source: exampleCapy,
  },
  {
    id: "crash",
    label: "Trap backtrace",
    source: crashCapy,
  },
  {
    id: "ansi_codes",
    label: "ANSI escape codes",
    source: ansiCodesCapy,
  },
];

export function findExampleById(id: string): PlaygroundExample | undefined {
  return PLAYGROUND_EXAMPLES.find((ex) => ex.id === id);
}
