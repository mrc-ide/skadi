import { SkadiHooks, SkadiHooksPerStore } from "./types"

declare var skadiHooks: SkadiHooks | undefined;

export const doHook = <H extends keyof SkadiHooksPerStore>(
  storeName: string,
  hook: H,
  ...args: Parameters<SkadiHooksPerStore[H]>
) => {
  skadiHooks &&
  skadiHooks[storeName] &&
  skadiHooks[storeName][hook] &&
  (skadiHooks[storeName][hook] as any)(...args);
};
