import { OnboardingPanel } from "@/domains/auth/components/onboarding-panel";
import { useNativePanelShell } from "@/app/use-native-panel-shell";

/**
 * Mounts GooBar's auth-first panel experience inside the main Tauri webview.
 */
export function App() {
  const { anchorX, isHeightClamped, panelHeight, panelRef, suspendPanelAutoHide } =
    useNativePanelShell();

  return (
    <main className="inline-block overflow-hidden">
      <OnboardingPanel
        anchorX={anchorX}
        isHeightClamped={isHeightClamped}
        panelHeight={panelHeight}
        panelRef={panelRef}
        suspendPanelAutoHide={suspendPanelAutoHide}
      />
    </main>
  );
}
