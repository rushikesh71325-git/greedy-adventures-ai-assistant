import fs from "node:fs";
import path from "node:path";

let cachedSystemPrompt: string | null = null;

export function getSystemPrompt(): string {
  if (cachedSystemPrompt) {
    return cachedSystemPrompt;
  }

  const dataDir = path.join(process.cwd(), "data");
  const promptText = fs.readFileSync(path.join(dataDir, "prompt.md"), "utf8");
  const packagesJson = fs.readFileSync(
    path.join(dataDir, "packages.json"),
    "utf8"
  );

  const knowledgeDir = path.join(dataDir, "knowledge");
  const knowledgeFiles = fs
    .readdirSync(knowledgeDir)
    .filter((file) => file.endsWith(".md") && file !== "REPORT.md")
    .sort();

  const knowledgeSections = knowledgeFiles.map((file) => {
    const content = fs.readFileSync(path.join(knowledgeDir, file), "utf8");
    return `<!-- ${file} -->\n${content}`;
  });

  cachedSystemPrompt = [
    promptText.trim(),
    "## Verified Packages & Courses (data/packages.json)\n```json\n" +
      packagesJson.trim() +
      "\n```",
    "## Verified Policies, Eligibility & Blog Summaries\n" +
      knowledgeSections.join("\n\n---\n\n"),
  ].join("\n\n");

  return cachedSystemPrompt;
}
