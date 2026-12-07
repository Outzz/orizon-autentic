import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ProjectsList } from "@/components/workspace/ProjectsList";
import { workspaceProjectsQueryOptions } from "@/lib/workspace/queries";
import { privateWorkspaceHead } from "@/lib/workspace/metadata";

export const Route = createFileRoute("/_workspace/projetos/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceProjectsQueryOptions),
  head: () => privateWorkspaceHead("Meus projetos | Orizon", "Projetos criados e organizados na plataforma privada Orizon."),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { data } = useSuspenseQuery(workspaceProjectsQueryOptions);
  return <ProjectsList projects={data} />;
}
