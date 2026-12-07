import View from "./view";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <View id={(await params).id} />;
}
