import { buildDashboardData } from "./dashboard";
import { loadIndexedDBSnapshot, writeIndexedDBProject } from "./indexeddb";
import { buildProject, projectInputSchema, projectToInput, type ProjectInput } from "./projects";
import type { WorkspaceActivity, WorkspaceProject, WorkspaceSnapshot } from "./types";

export interface WorkspaceStorage {
  loadSnapshot(): Promise<WorkspaceSnapshot>;
  writeProject(project: WorkspaceProject | string, activity: WorkspaceActivity): Promise<void>;
}

export const indexedDBWorkspaceStorage: WorkspaceStorage = {
  loadSnapshot: loadIndexedDBSnapshot,
  writeProject: writeIndexedDBProject,
};

export class WorkspaceService {
  constructor(private readonly storage: WorkspaceStorage) {}

  async getDashboard() {
    return buildDashboardData(await this.storage.loadSnapshot());
  }

  async getProjects() {
    return (await this.storage.loadSnapshot()).projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async getProject(id: string) {
    return (await this.storage.loadSnapshot()).projects.find((project) => project.id === id) ?? null;
  }

  async getActivities() {
    return (await this.storage.loadSnapshot()).activities.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  private async persist(project: WorkspaceProject | string, kind: WorkspaceActivity["kind"], description: string) {
    await this.storage.writeProject(project, {
      id: crypto.randomUUID(), kind, description,
      projectId: typeof project === "string" ? project : project.id,
      createdAt: new Date().toISOString(),
    });
  }

  async createProject(input: ProjectInput) {
    const project = buildProject(input);
    await this.persist(project, "project_created", `Projeto “${project.name}” criado.`);
    return project;
  }

  async updateProject(id: string, input: ProjectInput) {
    const previous = await this.getProject(id);
    if (!previous) throw new Error("Este projeto não foi encontrado.");
    const project = { ...previous, ...projectInputSchema.parse(input), updatedAt: new Date().toISOString() };
    await this.persist(project, "project_updated", `Projeto “${project.name}” atualizado.`);
    return project;
  }

  async saveProjectHTML(id: string, html: string) {
    const previous = await this.getProject(id);
    if (!previous) throw new Error("Este projeto não foi encontrado.");
    const project = { ...previous, html, updatedAt: new Date().toISOString() };
    await this.persist(project, "project_updated", `Código de “${project.name}” salvo.`);
    return project;
  }

  async duplicateProject(id: string) {
    const previous = await this.getProject(id);
    if (!previous) throw new Error("Este projeto não foi encontrado.");
    const copy = buildProject({ ...projectToInput(previous), name: `${previous.name} — cópia`, status: "draft" });
    if (previous.html !== undefined) copy.html = previous.html;
    await this.persist(copy, "project_created", `Projeto “${previous.name}” duplicado.`);
    return copy;
  }

  async deleteProject(id: string) {
    const previous = await this.getProject(id);
    if (!previous) throw new Error("Este projeto não foi encontrado.");
    await this.persist(id, "project_deleted", `Projeto “${previous.name}” excluído.`);
  }
}

export const workspaceService = new WorkspaceService(indexedDBWorkspaceStorage);
