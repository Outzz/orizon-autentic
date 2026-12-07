import { z } from "zod";
import type { WorkspaceProject } from "./types";

export const projectTypes = ["Site institucional", "Landing page", "CRM", "Automação", "Sistema", "Aplicativo", "Outro"] as const;
export const projectTemplates = [
  { id: "blank", name: "Do zero", description: "Uma página inicial limpa para começar.", type: "Site institucional" },
  { id: "institutional", name: "Institucional", description: "Apresentação, serviços e contato.", type: "Site institucional" },
  { id: "landing", name: "Landing page", description: "Oferta, benefícios e contato.", type: "Landing page" },
  { id: "dashboard", name: "Painel de gestão", description: "Estrutura visual com resumo e atividades, sem dados fictícios.", type: "Sistema" },
] as const;

export const projectInputSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do projeto."),
  description: z.string().trim(),
  type: z.string().trim().min(1, "Escolha um tipo de projeto."),
  status: z.enum(["draft", "development", "completed", "published"]),
  pages: z.array(z.string().trim().min(1)).default([]),
  requirements: z.string().trim().default(""),
  templateId: z.enum(["blank", "institutional", "landing", "dashboard"]).default("blank"),
});

export type ProjectInput = z.input<typeof projectInputSchema>;

function escapeHTML(text: string) {
  return text.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

export function createStarterHTML(input: ProjectInput): string {
  const name = escapeHTML(input.name);
  const description = escapeHTML(input.description);
  const pages = input.pages?.length ? input.pages : ["Início"];
  return `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title>
<style>
:root{--bg:#f5f7fa;--surface:#fff;--ink:#172334;--muted:#556378;--accent:#006bff;--line:#dce2e9}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font:16px/1.7 system-ui,sans-serif;color:var(--ink);background:var(--bg)}header{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:24px 6%;border-bottom:1px solid var(--line);flex-wrap:wrap;background:var(--surface)}nav{display:flex;gap:20px;flex-wrap:wrap}a{color:var(--accent);text-decoration:none}main{max-width:1050px;margin:auto;padding:56px 6%}h1{font-size:40px;line-height:1.2;overflow-wrap:anywhere}h2{font-size:24px}p{color:var(--muted);white-space:pre-wrap;overflow-wrap:anywhere}section{padding:32px 0;border-bottom:1px solid var(--line)}footer{padding:24px 6%;color:var(--muted);border-top:1px solid var(--line)}@media(max-width:600px){h1{font-size:30px}main{padding-top:32px}}
</style></head>
<body><header><strong>${name}</strong><nav>${pages.map((page, index) => `<a href="#pagina-${index}">${escapeHTML(page)}</a>`).join("")}</nav></header>
<main>${pages.map((page, index) => `<section id="pagina-${index}">${index === 0 ? `<h1>${name}</h1><p>${description}</p>` : `<h2>${escapeHTML(page)}</h2>`}</section>`).join("")}</main>
<footer>${name}</footer></body></html>`;
}

export function buildProject(input: ProjectInput, now = new Date().toISOString()): WorkspaceProject {
  const validated = projectInputSchema.parse(input);
  return { ...validated, id: crypto.randomUUID(), createdAt: now, updatedAt: now, html: createStarterHTML(validated) };
}

export function projectToInput(project: WorkspaceProject): ProjectInput {
  return projectInputSchema.parse({ ...project, templateId: project.templateId ?? "blank" });
}