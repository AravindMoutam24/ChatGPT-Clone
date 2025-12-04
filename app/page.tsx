import { Assistant } from "./assistant";
import { ClientOnly } from "@/components/client-only";

export default function Home() {
  return (
    <ClientOnly
      fallback={
        <div className="flex h-screen items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold mb-2">Loading ChatAI...</h2>
            <p className="text-gray-600">Please wait while we initialize your AI assistant</p>
          </div>
        </div>
      }
    >
      <Assistant />
    </ClientOnly>
  );
}
