import { describe, expect, it } from "vitest";
import { WorkspaceService, type WorkspaceStorage } from "@/lib/workspace/service";
import { buildProject, createStarterHTML } from "@/lib/workspace/projects";
import type { WorkspaceSnapshot } from "@/lib/workspace/types";

function localService() {
  const snapshot: WorkspaceSnapshot = { projects: [], clients: [], activities: [] };
  const storage: WorkspaceStorage = {
    loadSnapshot: async () => structuredClone(snapshot),
    writeProject: async (project, activity) => {
      const id = typeof project === "string" ? project : project.id;
      snapshot.projects = snapshot.projects.filter((item) => item.id !== id);
      if (typeof project !== "string") snapshot.projects.push(structuredClone(project));
      snapshot.activities.push(structuredClone(activity));
    },
  };
  return new WorkspaceService(storage);
}

const input = { name: "Clínica Aurora", description: "Serviços e contato", type: "Site institucional", status: "draft" as const, pages: ["Início", "Serviços", "Contato"], requirements: "Catálogo de serviços", templateId: "institutional" as const };

describe("local project lifecycle", () => {
  it("creates an actual saved project without login and updates dashboard and history", async () => {
    const service = localService();
    const created = await service.createProject(input);
    expect(await service.getProject(created.id)).toMatchObject(input);
    expect(await service.getProjects()).toHaveLength(1);
    expect((await service.getDashboard()).metrics.totalProjects).toBe(1);
    expect((await service.getActivities()).map((activity) => activity.kind)).toEqual(["project_created"]);
  });

  it("persists edits and status while preserving saved HTML", async () => {
    const service = localService();
    const created = await service.createProject(input);
    await service.saveProjectHTML(created.id, "<h1>Conteúdo editado</h1>");
    await service.updateProject(created.id, { ...input, name: "Aurora final", status: "completed" });
    expect(await service.getProject(created.id)).toMatchObject({ name: "Aurora final", status: "completed", html: "<h1>Conteúdo editado</h1>", createdAt: created.createdAt });
    expect((await service.getDashboard()).metrics.completedProjects).toBe(1);
  });

  it("duplicates independently and deletes only the selected project", async () => {
    const service = localService();
    const original = await service.createProject(input);
    const copy = await service.duplicateProject(original.id);
    expect(copy.id).not.toBe(original.id);
    expect(copy.html).toBe(original.html);
    await service.deleteProject(copy.id);
    expect(await service.getProject(copy.id)).toBeNull();
    expect(await service.getProject(original.id)).toMatchObject(input);
    expect((await service.getDashboard()).metrics.totalProjects).toBe(1);
    expect((await service.getActivities()).some((activity) => activity.kind === "project_deleted" && activity.projectId === copy.id)).toBe(true);
  });

  it("rejects blank names instead of creating an unusable project", () => {
    expect(() => buildProject({ ...input, name: "  " })).toThrow();
  });

  it("reports storage errors without pretending creation succeeded", async () => {
    const service = new WorkspaceService({ loadSnapshot: async () => ({ projects: [], clients: [], activities: [] }), writeProject: async () => { throw new Error("Armazenamento indisponível"); } });
    await expect(service.createProject(input)).rejects.toThrow("Armazenamento indisponível");
  });

  it("escapes project text in the real HTML starter", () => {
    const html = createStarterHTML({ ...input, name: '<script>alert("x")</script>', description: "<img src=x onerror=alert(1)>" });
    expect(html).not.toContain('<script>alert("x")</script>');
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;img");
  });
});