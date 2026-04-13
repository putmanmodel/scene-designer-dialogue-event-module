import { renderAuthoredSceneComparison } from "./src/compare/renderSceneComparison";

function runDemo(): void {
  const output = renderAuthoredSceneComparison();
  process.stdout.write(`${output}\n`);
}

runDemo();
