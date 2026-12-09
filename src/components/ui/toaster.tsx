import { Toaster as SonnerToaster } from "sonner";
import { useTheme } from "@/lib/theme-context";

export function Toaster() {
  const { resolvedTheme } = useTheme();
  return (
    <SonnerToaster
      theme={resolvedTheme}
      position="top-right"
      richColors
      closeButton
      duration={4000}
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border border-border bg-card text-foreground shadow-xl font-sans text-xs",
          title: "font-semibold",
          description: "text-muted-foreground",
        },
      }}
    />
  );
}
