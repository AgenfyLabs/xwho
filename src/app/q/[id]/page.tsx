import { ThreadPage } from "@/components/qa-page";
import { privateMetadata } from "@/lib/seo";

export const metadata = privateMetadata("收到的提问", "仅提问者和收件人可见。");

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ThreadPage id={(await params).id} received={true} />;
}
