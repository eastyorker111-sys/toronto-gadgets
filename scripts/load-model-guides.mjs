// Lets the build scripts read app/data/model-guides.ts (Node can't import TypeScript on its own here).
import { readFile } from "node:fs/promises";
import ts from "typescript";

export async function loadModelGuides(path = "app/data/model-guides.ts") {
  const { outputText } = ts.transpileModule(await readFile(path, "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  return (await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`)).MODEL_GUIDES;
}
