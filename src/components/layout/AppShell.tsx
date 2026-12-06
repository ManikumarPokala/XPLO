import { AppNav } from "./AppNav";

export interface AppShellProps {
  children: React.ReactNode;
  playerName?: string | null;
  storageMode?: string;
}

export function AppShell({ children, playerName, storageMode }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <AppNav playerName={playerName} storageMode={storageMode} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:py-8 lg:pb-12">
        {children}
      </main>
    </div>
  );
}
