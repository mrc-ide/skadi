import { Component, createEffect, on } from "solid-js";
import { useStore } from "../store";
import { Chart2 } from "@reside-ic/skadi-chart";
import { doHook } from "../hooks/utils";

export type CustomPlotProps = { store: string, id: string }

const CustomPlot: Component<CustomPlotProps> = props => {
  const store = useStore(props.store);
  let plot!: HTMLDivElement;

  const drawChart = () => {
    doHook(props.store, "customPlot", props.id, plot, store.graphStates.rawData, Chart2, store);
  };

  createEffect(on(store.params, drawChart));

  return (
    <div ref={plot} style={{ height: "300px" }}></div>
  );
};

export default CustomPlot;
