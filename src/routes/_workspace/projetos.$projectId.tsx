import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FolderSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectDetail } from "@/components/workspace/ProjectDetail";
import { workspaceProjectQueryOptions } from "@/lib/workspace/queries";
import { privateWorkspaceHead } from "@/lib/workspace/metadata";

export const Route = createFileRoute("/_workspace/projetos/$projectId")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(workspaceProjectQueryOptions(params.projectId)),
  head: ({ loaderData }) => privateWorkspaceHead(`${loaderData?.name ?? "Projeto"} | Projetos Orizon`, "Detalhes, requisitos e código de um projeto salvo na plataforma local Orizon."),
  component: ProjectPage,
});

function ProjectPage() {
  const { projectId } = Route.useParams();
  const { data } = useSuspenseQuery(workspaceProjectQueryOptions(projectId));
  if (!data) return <main className="flex min-h-96 flex-col items-center justify-center gap-5 px-4 text-center"><FolderSearch className="h-10 w-10 text-muted-foreground" /><h1 className="text-2xl font-semibold">Projeto não encontrado neste navegador</h1><Button asChild><Link to="/projetos">Meus projetos</Link></Button></main>;
  return <ProjectDetail key={data.id} project={data} />;
}