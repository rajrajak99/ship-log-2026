import { buildTimeCapsuleManifest } from "@/lib/capsule";
import { ShipLogApp } from "@/components/ShipLogApp";

export default function HomePage() {
  const manifest = buildTimeCapsuleManifest();
  const configuredTx = process.env.NEXT_PUBLIC_SOLANA_MEMO_TX?.trim() || null;

  return <ShipLogApp manifest={manifest} configuredTx={configuredTx} />;
}
