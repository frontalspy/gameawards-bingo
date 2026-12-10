import { createContext, useContext } from "react";
import type { BingoApi } from "./hooks/useBingoState";

export const BingoContext = createContext<BingoApi | null>(null);

export function useBingo(): BingoApi {
  const api = useContext(BingoContext);
  if (!api) throw new Error("useBingo must be used inside <BingoProvider>");
  return api;
}
