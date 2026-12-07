import { createFileRoute } from "@tanstack/react-router";
import { History } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { workspaceActivitiesQueryOptions } from "@/lib/workspace/queries";
import { privateWorkspaceHead } from "@/lib/workspace/metadata";

export const Route = createFileRoute("/_workspace/historico")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceActivitiesQueryOptions),
  head: () => privateWorkspaceHead("Histórico | Orizon", "Histórico local de alterações da plataforma privada Orizon."),
  component: HistoryPage,
});

function HistoryPage() {
  const { data } = useSuspenseQuery(workspaceActivitiesQueryOptions);
  return <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8"><p className="eyebrow">Atividades locais</p><h1 className="mt-3 text-3xl font-bold">Histórico</h1>{data.length ? <ul className="mt-8 divide-y divide-border">{data.map((activity) => <li key={activity.id} className="flex gap-4 py-5"><History className="mt-1 h-4 w-4 shrink-0 text-highlight" /><div className="min-w-0"><p className="break-words text-sm">{activity.description}</p><time className="mt-1 block text-xs text-muted-foreground">{new Date(activity.createdAt).toLocaleString("pt-BR")}</time></div></li>)}</ul> : <div className="mt-16 text-center"><History className="mx-auto h-10 w-10 text-muted-foreground" /><h2 className="mt-4 font-semibold">Nenhuma atividade registrada</h2></div>}</main>;
}
