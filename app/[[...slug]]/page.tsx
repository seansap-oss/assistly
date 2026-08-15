import { AssistlyApp } from "@/components/assistly-app";

export default async function AssistlyRoute({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  return <AssistlyApp initialPath={`/${slug.join("/")}`} />;
}
