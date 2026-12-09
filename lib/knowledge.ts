import fs from "node:fs";
import path from "node:path";
import { ALL_PACKAGES, ALL_REELS } from "./packages";

let cachedSystemPrompt: string | null = null;

export function getSystemPrompt(): string {
  const isProd = process.env.NODE_ENV === "production";
  if (isProd && cachedSystemPrompt) {
    return cachedSystemPrompt;
  }

  const dataDir = path.join(process.cwd(), "data");
  const promptText = fs.readFileSync(path.join(dataDir, "prompt.md"), "utf8");
  const packagesJson = fs.readFileSync(
    path.join(dataDir, "packages.json"),
    "utf8"
  );
  const reelsJson = fs.readFileSync(path.join(dataDir, "reels.json"), "utf8");

  const validPackageIds = ALL_PACKAGES.map((p) => p.slug).join(", ");
  const validReelIds = ALL_REELS.map((r) => r.id).join(", ");

  const knowledgeDir = path.join(dataDir, "knowledge");
  const knowledgeFiles = fs
    .readdirSync(knowledgeDir)
    .filter(
      (file) =>
        file.endsWith(".md") &&
        file !== "REPORT.md" &&
        file !== "original-site-booking.md"
    )
    .sort();

  const knowledgeSections = knowledgeFiles.map((file) => {
    const content = fs.readFileSync(path.join(knowledgeDir, file), "utf8");
    return `<!-- ${file} -->\n${content}`;
  });

  const assembled = [
    promptText.trim(),
    `## Valid IDs for Tools\n- **Valid Package IDs** (for \`showPackages\`, \`comparePackages\`, and \`showMedia\` photo): ${validPackageIds}\n- **Valid Reel IDs** (for \`showMedia\` video): ${validReelIds}`,
    "## Verified Packages & Courses (data/packages.json)\n```json\n" +
      packagesJson.trim() +
      "\n```",
    "## Verified Reels (data/reels.json)\n```json\n" +
      reelsJson.trim() +
      "\n```",
    "## Verified Policies, Eligibility & Blog Summaries\n" +
      knowledgeSections.join("\n\n---\n\n"),
  ].join("\n\n");

  if (isProd) {
    cachedSystemPrompt = assembled;
  }

  return assembled;
}
