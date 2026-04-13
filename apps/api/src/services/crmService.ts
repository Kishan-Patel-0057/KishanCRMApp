import type { ListParams } from "../repositories/baseRepository.js";
import { BaseRepository } from "../repositories/baseRepository.js";
import { entityConfigs } from "./crmConfigs.js";

export class CrmService {
  private readonly repositories = Object.fromEntries(
    Object.entries(entityConfigs).map(([key, config]) => [key, new BaseRepository(config)]),
  );

  list(entity: string, params: ListParams) {
    return this.repositories[entity].list(params);
  }

  get(entity: string, id: string) {
    return this.repositories[entity].getById(id);
  }

  create(entity: string, payload: Record<string, unknown>) {
    return this.repositories[entity].create(payload);
  }

  update(entity: string, id: string, payload: Record<string, unknown>) {
    return this.repositories[entity].update(id, payload);
  }

  remove(entity: string, id: string) {
    return this.repositories[entity].remove(id);
  }
}

export const crmService = new CrmService();

