import { JsonPatchOperation } from "./json-patch";
import { PageMeta } from "./page-meta";
import { AssignedUser } from "./user";

export interface HistoryPagination {
  totalPages: number;
  currentPage: number;
  size: number;
  totalElements: number;
}

export interface UpdateList {
  updates: Update[];
  pagination?: HistoryPagination;
}

export interface Update {
  id: string;
  resourceId: string;
  person: AssignedUser;
  datetime: string;
  operations: JsonPatchOperation[];
}

export interface ResourceHistoryPerson {
  id: string;
  email?: string | null;
  name?: string | null;
}

export interface ResourceHistoryOperation {
  op: "add" | "remove" | "replace" | "move" | "copy" | "test";
  path: string;
  value?: unknown;
  from?: string;
}

export interface ResourceHistoryEntry {
  id: string;
  catalogId: string;
  resourceId: string;
  person: ResourceHistoryPerson;
  datetime: string;
  operations: ResourceHistoryOperation[];
}

export interface ResourceHistoryPage {
  hits: ResourceHistoryEntry[];
  page: PageMeta;
}
