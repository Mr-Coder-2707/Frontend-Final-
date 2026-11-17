import { AppRoot } from "@/components/app-root";
import { Providers } from "@/components/providers";

export default function Home() {
  return (
    <Providers>
      <AppRoot />
    </Providers>
  );
}
