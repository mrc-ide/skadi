import { NamedResult } from "@reside-ic/dust2";
import { ParamValues } from "../schemas/json/types";
import { Fixed, ModelRunResult } from "../store/types";

export type SkadiHooksPerStore = {
  beforeEachRun: (fixed: Fixed, params: ParamValues) => void,
  afterEachRun: (data: NamedResult, fixed: Fixed, params: ParamValues) => void,
  beforeAllRuns: (fixed: Fixed, params: ParamValues) => void,
  afterAllRuns: (result: ModelRunResult, fixed: Fixed, params: ParamValues) => void,
}

export type SkadiHooks = Record<string, Partial<SkadiHooksPerStore>>
