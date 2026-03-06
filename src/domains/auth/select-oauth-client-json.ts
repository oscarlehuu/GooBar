/**
 * Opens a file picker for GooBar's Google OAuth client JSON and forwards the file contents.
 */
export async function selectOauthClientJson(
  suspendPanelAutoHide: (durationMs?: number) => Promise<void>,
  onSelect: (contents: string) => Promise<void>,
) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.style.position = "fixed";
  input.style.left = "-9999px";
  input.style.top = "-9999px";
  document.body.append(input);
  input.onchange = async () => {
    const file = input.files?.[0];
    input.remove();
    if (!file) {
      return;
    }

    const contents = await file.text();
    await onSelect(contents);
  };

  input.addEventListener(
    "cancel",
    () => {
      input.remove();
    },
    { once: true },
  );

  // Do not await here. The file picker must still run inside the original click
  // gesture or WebKit can suppress it and nothing appears to happen.
  void suspendPanelAutoHide();
  input.click();
}
