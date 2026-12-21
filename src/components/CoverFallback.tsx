import { useMemo } from "react";
import { scenery } from "./landscape";
export function CoverFallback({
  title,
  big,
}: {
  title: string;
  big?: boolean;
}) {
  const backgroundImage = useMemo(() => scenery(title), [title]);
  return (
    <div
      aria-hidden="true"
      className={"cover-fallback art-print" + (big ? " big" : "")}
      style={{ backgroundImage }}
    >
      <span className="fb-title">{title}</span>
    </div>
  );
}
