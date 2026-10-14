import RenderStudio from "@/components/scene/RenderStudio";

// Dev-only route (the `.dev.tsx` extension is only registered by `next dev`).
export default function RenderPage() {
  return <RenderStudio />;
}
