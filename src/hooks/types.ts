import { NamedResult } from "@reside-ic/dust2";
import { ParamValues } from "../schemas/json/types";
import { Fixed, ModelRunResult, Store } from "../store/types";
import { Chart2 } from "@reside-ic/skadi-chart";

export type SkadiHooksPerStore = {
  beforeEachRun: (fixed: Fixed, params: ParamValues) => void,
  afterEachRun: (data: NamedResult, fixed: Fixed, params: ParamValues) => void,
  beforeAllRuns: (fixed: Fixed, params: ParamValues) => void,
  afterAllRuns: (result: ModelRunResult, fixed: Fixed, params: ParamValues) => void,
  customPlot: (
    id: string,
    el: HTMLDivElement,
    result: ModelRunResult,
    skadiChart: typeof Chart2,
    store: Store
  ) => void,
}

export type SkadiHooks = Record<string, Partial<SkadiHooksPerStore>>
