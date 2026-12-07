import { queryOptions } from "@tanstack/react-query";
import { workspaceService } from "./service";

export const workspaceDashboardQueryOptions = queryOptions({
  queryKey: ["workspace", "dashboard"],
  queryFn: () => workspaceService.getDashboard(),
  staleTime: 5_000,
});

export const workspaceProjectsQueryOptions = queryOptions({
  queryKey: ["workspace", "projects"],
  queryFn: () => workspaceService.getProjects(),
});

export const workspaceProjectQueryOptions = (id: string) => queryOptions({
  queryKey: ["workspace", "project", id],
  queryFn: () => workspaceService.getProject(id),
});

export const workspaceActivitiesQueryOptions = queryOptions({
  queryKey: ["workspace", "activities"],
  queryFn: () => workspaceService.getActivities(),
});
