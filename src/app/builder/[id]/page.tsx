import { BuilderPage } from "@/components/builder/builder-page";

export default async function BuilderRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BuilderPage id={id} />;
}
