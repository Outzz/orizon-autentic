import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { projectTemplates, createStarterHTML } from "@/lib/workspace/projects";
import { privateWorkspaceHead } from "@/lib/workspace/metadata";

export const Route = createFileRoute("/_workspace/templates")({
  head: () => privateWorkspaceHead("Templates | Orizon", "Biblioteca privada de modelos para novos projetos Orizon."),
  component: TemplatesPage,
});

function TemplatesPage() {
  return <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><p className="eyebrow">Pontos de partida</p><h1 className="mt-3 text-3xl font-bold">Templates</h1><div className="mt-8 grid gap-5 md:grid-cols-2">{projectTemplates.map((template) => {
    const pages = template.id === "institutional" ? ["Início", "Sobre", "Serviços", "Contato"] : template.id === "landing" ? ["Início", "Benefícios", "Contato"] : template.id === "dashboard" ? ["Resumo", "Projetos", "Atividades"] : ["Início"];
    return <article key={template.id} className="overflow-hidden rounded-lg border border-border bg-card"><iframe title={`Modelo ${template.name}`} tabIndex={-1} sandbox="" srcDoc={createStarterHTML({ name: template.name, description: template.description, type: template.type, status: "draft", pages })} className="pointer-events-none h-56 w-full border-b border-border bg-surface" /><div className="p-5"><div className="flex items-center gap-2"><LayoutTemplate className="h-4 w-4 text-highlight" /><h2 className="font-semibold">{template.name}</h2></div><p className="mt-2 text-sm text-muted-foreground">{template.description}</p><Button asChild variant="outline" className="mt-5"><Link to="/projetos/novo" search={{ modelo: template.id }}>Usar modelo</Link></Button></div></article>;
  })}</div></main>;
}
