import { describe, expect, test } from "vitest";
import { parseAndProcessHtml } from "../../../src/schemas/html/parseAndProcess";
import { ModelMetadata } from "../../../src/schemas/json/types";

describe("parse and process", () => {
  test("can parse and process html", () => {
    const modelMetadata: ModelMetadata = {
      time: "continuous",
      variables: ["S", "I", "R"].map(name => ({ name })),
      parameters: ["beta", "sigma"].map(name => ({ name })),
      data: [],
    };
    const jsonPayload = {
      model: { metadata: modelMetadata },
    };
    document.body.innerHTML = `
    <div class="w-storeCfg"
         w-store="basic"
         w-sync="xrange"></div>
    
    <div class="w-graphCfg"
         w-id="1"
         w-store="basic"
         w-vars="S"
         w-fixedid="main, sc1"></div>

    <div class="w-parCfg"
         w-store="basic"
         w-par="beta"
         w-val="4"
         w-min="1"
         w-max="6"
         w-step="0.1"></div>

    <div class="w-plot" data-w-type="ref" w-store="basic" w-id="1"></div>
    <div class="w-plot" data-w-type="ref" w-store="basic" w-id="1"></div>
    <div class="w-plot" data-w-type="cfg" w-store="basic" w-vars="I" w-fixedid="sc1, sc2"></div>
    <div class="w-plot"
         data-w-type="diff"
         w-ylock w-store="basic"
         w-vars="S"
         w-yrange="-10,10"
         w-fixedid1="main"
         w-fixedid2="sc1"></div>
    `;
    const { parsed, processed } = parseAndProcessHtml("basic", jsonPayload as any);

    // basic parsing
    expect(parsed.storeCfg).toStrictEqual([{ sync: ["xrange"] }]);
    expect(parsed.graphCfg[0].vars).toStrictEqual(["S"]);
    expect(parsed.graphCfg[0].fixedid).toStrictEqual(["main", "sc1"]);

    // parsing plots
    expect(parsed.plot[0]).toStrictEqual({ id: "1" });
    expect(parsed.plot[1]).toStrictEqual({ id: "1" });
    expect((parsed.plot[2] as any).vars).toStrictEqual(["I"]);
    expect((parsed.plot[2] as any).fixedid).toStrictEqual(["sc1", "sc2"]);
    expect((parsed.plot[3] as any).ylock).toBe(true);
    expect((parsed.plot[3] as any).vars).toStrictEqual(["S"]);
    expect((parsed.plot[3] as any).yrange).toStrictEqual([-10, 10]);
    expect((parsed.plot[3] as any).fixedid1).toStrictEqual("main");
    expect((parsed.plot[3] as any).fixedid2).toStrictEqual("sc1");

    // all vars used in page
    expect(processed.vars).toStrictEqual(["S", "I"]);

    // there are 4 plots but 2 have reference "w-id" to same graphCfg
    expect(processed.plot).toHaveLength(3);

    // resolved reference correctly
    expect(processed.plot[0].config).toStrictEqual(parsed.graphCfg[0]);

    // no reference so just used the graph config defined in HTML
    expect(processed.plot[1].config).toStrictEqual(parsed.plot[2]);
    expect(processed.plot[1].type).toBe("cfg");

    // diff type
    expect(processed.plot[2].type).toBe("diff");
  });
});
