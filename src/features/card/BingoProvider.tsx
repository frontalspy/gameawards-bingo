import type { ReactNode } from "react";
import { BingoContext } from "./BingoContext";
import { useBingoState } from "./hooks/useBingoState";

export function BingoProvider({
  children,
}: {
  children: ReactNode;
}): React.JSX.Element {
  return (
    <BingoContext.Provider value={useBingoState()}>
      {children}
    </BingoContext.Provider>
  );
}
