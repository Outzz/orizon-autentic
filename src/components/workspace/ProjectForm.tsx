import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { projectStatusLabels } from "@/lib/workspace/dashboard";
import { projectTemplates, projectTypes, projectInputSchema, type ProjectInput } from "@/lib/workspace/projects";

export function ProjectForm({ initial, onSubmit, editing = false }: {
  initial: ProjectInput;
  onSubmit: (input: ProjectInput) => Promise<void>;
  editing?: boolean;
}) {
  const [values, setValues] = useState(initial);
  const [pagesText, setPagesText] = useState(initial.pages?.join("\n") ?? "Início");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = projectInputSchema.safeParse({ ...values, pages: [...new Set(pagesText.split("\n").map((line) => line.trim()).filter(Boolean))] });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Revise os dados do projeto."); return; }
    setBusy(true);
    try { await onSubmit(parsed.data); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível salvar. Tente novamente."); }
    finally { setBusy(false); }
  }

  function chooseTemplate(id: string) {
    const template = projectTemplates.find((item) => item.id === id);
    if (!template) return;
    setValues((current) => ({ ...current, templateId: template.id, type: template.type }));
    setPagesText(id === "institutional" ? "Início\nSobre\nServiços\nContato" : id === "landing" ? "Início\nBenefícios\nContato" : id === "dashboard" ? "Resumo\nProjetos\nAtividades" : "Início");
  }

  return (
    <form onSubmit={(event) => { void submit(event); }} className="space-y-8">
      <fieldset disabled={busy} className="space-y-8">
        {!editing && <section className="border-b border-border pb-8">
          <h2 className="text-lg font-semibold">Ponto de partida</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {projectTemplates.map((template) => <Button type="button" key={template.id} variant="outline" aria-pressed={values.templateId === template.id} onClick={() => chooseTemplate(template.id)} className={`h-auto min-h-24 items-start justify-start whitespace-normal rounded-lg p-4 text-left ${values.templateId === template.id ? "border-primary bg-accent" : ""}`}>
              <span><span className="block font-semibold">{template.name}</span><span className="mt-1 block text-sm font-normal text-muted-foreground">{template.description}</span></span>
            </Button>)}
          </div>
        </section>}
        <section className="space-y-5">
          <h2 className="text-lg font-semibold">Dados do projeto</h2>
          <div className="space-y-2"><Label htmlFor="project-name">Nome do projeto *</Label><Input id="project-name" autoComplete="off" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} required placeholder="Ex.: Clínica Aurora" /></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="project-type">Tipo de projeto</Label><Select value={values.type} onValueChange={(type) => setValues({ ...values, type })}><SelectTrigger id="project-type"><SelectValue /></SelectTrigger><SelectContent>{[...new Set([...projectTypes, values.type])].map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="project-status">Status</Label><Select value={values.status} onValueChange={(status) => { const parsed = projectInputSchema.shape.status.safeParse(status); if (parsed.success) setValues({ ...values, status: parsed.data }); }}><SelectTrigger id="project-status"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(projectStatusLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="space-y-2"><Label htmlFor="project-description">Descrição</Label><Textarea id="project-description" rows={4} value={values.description} onChange={(event) => setValues({ ...values, description: event.target.value })} placeholder="O objetivo e o público do projeto" /></div>
        </section>
        <section className="grid gap-5 border-t border-border pt-8 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="project-pages">Páginas ou seções (uma por linha)</Label><Textarea id="project-pages" rows={6} value={pagesText} onChange={(event) => setPagesText(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="project-requirements">Funcionalidades e requisitos</Label><Textarea id="project-requirements" rows={6} value={values.requirements ?? ""} onChange={(event) => setValues({ ...values, requirements: event.target.value })} placeholder="Ex.: catálogo de serviços, contato, integração futura..." /></div>
        </section>
      </fieldset>
      {error && <p role="alert" className="rounded-lg border border-destructive p-4 text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <p className="text-xs text-muted-foreground">Salvo neste navegador · Sem login</p>
        <Button type="submit" disabled={busy} size="lg">{busy ? <Loader2 className="animate-spin" /> : editing ? <Save /> : <ArrowRight />}{busy ? "Salvando..." : editing ? "Salvar alterações" : "Criar projeto"}</Button>
      </div>
    </form>
  );
}