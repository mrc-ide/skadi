import { describe, expect, test } from "vitest";
import { ModelMetadata } from "../../../src/schemas/json/types";
import { validateHtml, validateStructure } from "../../../src/schemas/html/validate";
import { ClassName, PlotType } from "../../../src/schemas/html/schema";
import { w } from "../../../src/schemas/html/utils";

describe("html", () => {
  const modelMetadata: ModelMetadata = {
    time: "continuous",
    variables: ["v1", "v2"].map(name => ({ name })),
    parameters: ["p1", "p2"].map(name => ({ name })),
    data: ["d1", "d2"].map(name => ({ name })),
  };
  const fixedParamSets = [{ id: "f1" }, { id: "f2" }];
  const forms = [{ id: "form1" }, { id: "form2" }];
  const jsonPayload = {
    model: { metadata: modelMetadata },
    fixedParamSets, forms
  };

  const expectValidateErr = (
    htmlTags: {
      class: ClassName,
      type?: PlotType,
      attrs: [string, string][]
    }[],
    errMsgs: string[] | null = null,
    validateFullHtml: boolean = false,
  ) => {
    let html = "";
    htmlTags.forEach(h => {
      h.attrs.push(["store", "1"]);
      let attrString = h.attrs.map(a => `${w(a[0] as any)}="${a[1]}"`).join(" ");
      if (h.type) attrString += ` data-w-type="${h.type}"`;
      const el = `<div class="${w(h.class)}" ${attrString}></div>`
      html += el;
    });
    document.body.innerHTML = html;
    const validate = () => validateFullHtml
      ? validateHtml("1", jsonPayload as any)
      : validateStructure("1", jsonPayload as any);
    if (!errMsgs) {
      expect(validate).not.toThrow()
    } else {
      const lookAheads = errMsgs.map(msg => `(?=.*${msg})`).join("");
      const errRegex = new RegExp(`^${lookAheads}.*`, "i");
      expect(validate).toThrow(errRegex);
    }
  };


  test("validates storeCfg", () => {
    expectValidateErr([
      {
        class: "storeCfg",
        attrs: [["sync", "xrange"]]
      }
    ]);

    expectValidateErr([
      {
        class: "storeCfg",
        attrs: [["sync", "xrange, somethingwrong"]]
      }
    ], ["Cannot parse", "syncableKey"]);
  });

  test("validates graphCfg", () => {
    expectValidateErr([
      {
        class: "graphCfg",
        attrs: [["vars", "v1,v2"]]
      }
    ], ["w-id", "missing"]);

    expectValidateErr([
      {
        class: "graphCfg",
        attrs: [["id", "foo"], ["vars", "a,v2"]]
      }
    ], ["Cannot parse", "variable"]);

    expectValidateErr([
      {
        class: "graphCfg",
        attrs: [["id", "foo"], ["vars", "v1,v2"]]
      },
      {
        class: "graphCfg",
        attrs: [["id", "foo"], ["ylog", "true"]]
      },
    ], ["unique by w-id"]);
  });

  test("validates parCfg", () => {
    expectValidateErr([
      {
        class: "parCfg",
        attrs: [
          ["par", "p3"],
          ["val", "2"],
          ["min", "0"],
          ["max", "10"],
        ]
      }
    ], ["Cannot parse", "parameter"]);

    expectValidateErr([
      {
        class: "parCfg",
        attrs: [
          ["par", "p1"],
          ["val", "2"],
          ["min", "0"],
          ["max", "10"],
        ]
      },
      {
        class: "parCfg",
        attrs: [
          ["par", "p1"],
          ["val", "2"],
          ["min", "0"],
          ["max", "10"],
        ]
      }
    ], ["unique by", "w-par"]);
  });

  test("validates parSlider", () => {
    expectValidateErr([
      {
        class: "parSlider",
        attrs: [["par", "p1"]]
      }
    ]);
  });

  test("validates plot", () => {
    expectValidateErr([
      {
        class: "plot",
        type: "cfg",
        attrs: [
          ["xrange", "10,-10"],
          ["fixedid", "v1"]
        ],
      }
    ], ["Cannot parse", "w-fixedid"]);

    expectValidateErr([
      {
        class: "plot",
        type: "cfg",
        attrs: [
          ["xrange", "10,-10"],
          ["fixedid", "f1"]
        ],
      }
    ]);

    expectValidateErr([
      {
        class: "plot",
        type: "diff",
        attrs: [
          ["xrange", "10,-10"],
          ["fixedid1", "main"],
          ["fixedid2", "f2"],
        ],
      }
    ]);
  });

  test("validates form", () => {
    expectValidateErr([
      {
        class: "form",
        attrs: [
          ["formid", "f1"]
        ],
      }
    ], ["Cannot parse", "w-formid"]);

    expectValidateErr([
      {
        class: "form",
        attrs: [
          ["formid", "form1"]
        ],
      }
    ]);
  });

  test("validates link between plot and graphCfg", () => {
    expectValidateErr([
      {
        class: "graphCfg",
        attrs: [["id", "plot1"]],
      },
      {
        class: "plot",
        type: "ref",
        attrs: [["id", "plot2"]],
      }
    ], ["corresponding w-graphCfg element"], true);

    expectValidateErr([
      {
        class: "graphCfg",
        attrs: [["id", "plot1"]],
      },
      {
        class: "plot",
        type: "ref",
        attrs: [["id", "plot1"]],
      }
    ], null, true);
  });

  test("validates at least one plot", () => {
    expectValidateErr([
      {
        class: "parCfg",
        attrs: [
          ["par", "p1"],
          ["val", "2"],
          ["min", "0"],
          ["max", "10"],
        ]
      },
    ], ["at least one plot"], true);
  });

  const placeholderPlot = {
    class: "plot",
    type: "cfg",
    attrs: [] as [string, string][]
  } as const;

  test("validates link between parSlider and parCfg", () => {
    expectValidateErr([
      placeholderPlot,
      {
        class: "parCfg",
        attrs: [
          ["par", "p1"],
          ["val", "2"],
          ["min", "0"],
          ["max", "10"],
        ]
      },
      {
        class: "parSlider",
        attrs: [["par", "p2"]],
      }
    ], ["corresponding w-parCfg element"], true);

    expectValidateErr([
      placeholderPlot,
      {
        class: "parCfg",
        attrs: [
          ["par", "p1"],
          ["val", "2"],
          ["min", "0"],
          ["max", "10"],
        ]
      },
      {
        class: "parSlider",
        attrs: [["par", "p1"]],
      }
    ], null, true);
  });

  test("validates variant of plot", () => {
    expectValidateErr([
      {
        class: "plot",
        type: "cfg",
        attrs: [["variant", "normal"]]
      }
    ], null, true);

    expectValidateErr([
      {
        class: "plot",
        type: "cfg",
        attrs: [["variant", "bar"]]
      }
    ], null, true);

    expectValidateErr([
      {
        class: "plot",
        type: "cfg",
        attrs: [["variant", "scatter"]]
      }
    ], ["variant", "one of normal, bar"], true);
  });
});
