import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("keeps the saved panel in view on load and restores its position after resizing", async () => {
  vi.stubGlobal("innerWidth", 1432);
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("chrome", {
    storage: {
      local: {
        get: async () => ({
          gptReaderUiState: { width: 296, height: 400, position: { left: 1532, top: 350 } }
        })
      }
    }
  });

  vi.spyOn(MutationObserver.prototype, "observe").mockImplementation(() => {});
  await import("./index");
  await vi.waitFor(() => expect(document.getElementById("gpt-reader-root")).toBeTruthy());
  const style = document.getElementById("gpt-reader-root")!.style;
  const position = () => [
    style.getPropertyValue("--gpt-reader-left"),
    style.getPropertyValue("--gpt-reader-top")
  ];
  expect(position()).toEqual(["1128px", "350px"]);

  vi.stubGlobal("innerWidth", 1366);
  vi.stubGlobal("innerHeight", 640);
  window.dispatchEvent(new Event("resize"));
  expect(position()).toEqual(["1062px", "232px"]);

  vi.stubGlobal("innerWidth", 1920);
  vi.stubGlobal("innerHeight", 1080);
  window.dispatchEvent(new Event("resize"));
  expect(position()).toEqual(["1532px", "350px"]);
});
