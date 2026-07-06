import { StoreProvider } from "./store";
import { Shell } from "./Shell";
import { Notifications } from "./Notifications";

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <StoreProvider>
      <Shell>{children}</Shell>
      <Notifications />
    </StoreProvider>
  );
}
