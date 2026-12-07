import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Copy, Download, Eye, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ProjectForm } from "./ProjectForm";
import { projectStatusLabels } from "@/lib/workspace/dashboard";
import { createStarterHTML, projectToInput, type ProjectInput } from "@/lib/workspace/projects";
import { workspaceService } from "@/lib/workspace/service";
import type { WorkspaceProject } from "@/lib/workspace/types";

function download(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ProjectDetail({ project }: { project: WorkspaceProject }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const savedHTML = project.html ?? createStarterHTML(projectToInput(project));
  const [html, setHTML] = useState(savedHTML);
  const [preview, setPreview] = useState(savedHTML);
  const [busy, setBusy] = useState(false);
  const dirty = html !== savedHTML;

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = ""; }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["workspace"] });
  }

  async function edit(input: ProjectInput) {
    await workspaceService.updateProject(project.id, input);
    await refresh();
    toast.success("Alterações salvas.");
  }

  async function action(kind: "delete" | "duplicate" | "code") {
    setBusy(true);
    try {
      if (kind === "delete") {
        await workspaceService.deleteProject(project.id);
        await refresh();
        toast.success("Projeto excluído.");
        await navigate({ to: "/projetos" });
      } else if (kind === "duplicate") {
        const copy = await workspaceService.duplicateProject(project.id);
        await refresh();
        toast.success("Cópia criada.");
        await navigate({ to: "/projetos/$projectId", params: { projectId: copy.id } });
      } else {
        await workspaceService.saveProjectHTML(project.id, html);
        setPreview(html);
        await refresh();
        toast.success("Código salvo.");
      }
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Não foi possível concluir a ação."); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <Button asChild variant="ghost" size="sm" className="-ml-3"><Link to="/projetos"><ArrowLeft />Meus projetos</Link></Button>
    <div className="mt-6 flex flex-wrap items-start justify-between gap-5">
      <div className="min-w-0"><p className="eyebrow">{project.type}</p><h1 className="mt-3 break-words text-3xl font-bold">{project.name}</h1><div className="mt-3 flex flex-wrap items-center gap-3"><span className="rounded-md bg-accent px-2 py-1 text-xs text-highlight">{projectStatusLabels[project.status]}</span><p className="text-xs text-muted-foreground">Salvo em {new Date(project.updatedAt).toLocaleString("pt-BR")}</p></div></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onClick={() => { void action("duplicate"); }}><Copy />Duplicar</Button>
        <Button variant="outline" onClick={() => download(JSON.stringify(project, null, 2), `projeto-${project.id}.json`, "application/json")} title="Exportar dados do projeto"><Download />Exportar dados</Button>
        <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" aria-label="Excluir projeto" title="Excluir projeto" disabled={busy}><Trash2 className="text-destructive" /></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Excluir este projeto?</AlertDialogTitle><AlertDialogDescription>“{project.name}” e seu código serão removidos deste navegador. Essa ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => { void action("delete"); }}>Excluir definitivamente</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
      </div>
    </div>
    <Tabs defaultValue="details" className="mt-8">
      <TabsList className="grid w-full max-w-sm grid-cols-3"><TabsTrigger value="details">Detalhes</TabsTrigger><TabsTrigger value="preview">Prévia</TabsTrigger><TabsTrigger value="code">Código</TabsTrigger></TabsList>
      <TabsContent value="details" className="mt-8 max-w-4xl"><ProjectForm key={`${project.id}-${project.updatedAt}`} initial={projectToInput(project)} onSubmit={edit} editing /></TabsContent>
      <TabsContent value="preview" className="mt-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">Prévia HTML estática</p><Button variant="outline" onClick={() => download(html, "index.html", "text/html")}><Download />Baixar HTML</Button></div><iframe title={`Prévia de ${project.name}`} srcDoc={preview} sandbox="" className="h-[600px] w-full rounded-lg border border-border bg-surface" /></TabsContent>
      <TabsContent value="code" className="mt-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{dirty ? "Alterações não salvas" : "Código salvo"}</p><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setPreview(html)}><Eye />Atualizar prévia</Button><Button disabled={busy || !dirty} onClick={() => { void action("code"); }}>{busy ? <Loader2 className="animate-spin" /> : <Save />}Salvar código</Button></div></div><Textarea aria-label="Código HTML do projeto" value={html} onChange={(event) => setHTML(event.target.value)} spellCheck={false} className="min-h-[520px] resize-y font-mono text-xs leading-6" /></TabsContent>
    </Tabs>
  </main>;
}