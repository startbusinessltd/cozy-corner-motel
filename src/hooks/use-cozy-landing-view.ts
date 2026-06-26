import { useMemo } from "react";
import { useTemplateData } from "@/hooks/use-template-data";
import { toMergedTemplateInput } from "@/lib/admin-preview-snapshot";
import { buildCozyLandingView } from "@/lib/map-template-to-cozy-landing";

export function useCozyLandingView() {
  const data = useTemplateData();
  const merged = useMemo(() => toMergedTemplateInput(data), [data]);
  return useMemo(() => buildCozyLandingView(merged), [merged]);
}
