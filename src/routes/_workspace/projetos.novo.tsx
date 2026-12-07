import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectForm } from "@/components/workspace/ProjectForm";
import { workspaceService } from "@/lib/workspace/service";
import { projectTemplates, type ProjectInput } from "@/lib/workspace/projects";
import { privateWorkspaceHead } from "@/lib/workspace/metadata";

export const Route = createFileRoute("/_workspace/projetos/novo")({
  validateSearch: (search: Record<string, unknown>) => ({
    ...(typeof search["descricao"] === "string"
      ? { descricao: search["descricao"].slice(0, 2000) }
      : {}),
    ...(typeof search["modelo"] === "string" ? { modelo: search["modelo"] } : {}),
  }),
  head: () => privateWorkspaceHead(
    "Criar projeto | Orizon",
    "Início de um novo projeto na plataforma privada Orizon.",
  ),
  component: NewProjectPage,
});

function NewProjectPage() {
  const { descricao, modelo } = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const template = projectTemplates.find((item) => item.id === modelo) ?? projectTemplates[0];
  const initial: ProjectInput = {
    name: "", description: descricao ?? "", type: template.type, status: "draft", templateId: template.id,
    requirements: "", pages: template.id === "institutional" ? ["Início", "Sobre", "Serviços", "Contato"] : template.id === "landing" ? ["Início", "Benefícios", "Contato"] : template.id === "dashboard" ? ["Resumo", "Projetos", "Atividades"] : ["Início"],
  };

  async function create(input: ProjectInput) {
    const project = await workspaceService.createProject(input);
    await queryClient.invalidateQueries({ queryKey: ["workspace"] });
    toast.success("Projeto criado e salvo neste navegador.");
    await navigate({ to: "/projetos/$projectId", params: { projectId: project.id } });
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link to="/"><ArrowLeft />Voltar ao dashboard</Link>
      </Button>
      <p className="eyebrow mt-8">Novo projeto</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Criar projeto</h1>
      <div className="mt-8"><ProjectForm key={modelo ?? "blank"} initial={initial} onSubmit={create} /></div>
    </main>
  );
}
