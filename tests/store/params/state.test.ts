import { describe, expect, test } from "vitest";
import { Fixed } from "../../../src/store/types";
import { getParamsStore } from "../../../src/store/params/state";
import { renderHook } from "@solidjs/testing-library";

type Pars = Record<string, number>

const getFixed = (pars: Pars): Fixed => {
  return {
    html: {
      parsed: {
        parCfg: Object.entries(pars)
          .map(([par, val]) => ({ par, val }))
      }
    },
    json: {
      forms: []
    }
  } as any as Fixed;
};

const setupParamsTest = (pars: Pars) => {
  return renderHook(
    () => getParamsStore("store", getFixed(pars), {})
  ).result;
};

describe("params state", () => {
  test("initialises pars", async () => {
    const promise = setupParamsTest({
      beta: 4, sigma: 3
    });
    const { params } = await promise;
    expect(params()).toStrictEqual({
      static: {},
      user: { beta: 4, sigma: 3 }
    })
  });

  test("producer interface", async () => {
    const promise = setupParamsTest({
      beta: 4, sigma: 3
    });
    const { params, setParams } = await promise;
    setParams(p => p.user.beta = 100);
    expect(params()).toStrictEqual({
      static: {},
      user: { beta: 100, sigma: 3 }
    })
  });
});
