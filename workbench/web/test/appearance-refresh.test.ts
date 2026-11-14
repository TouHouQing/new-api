import { expect, test } from "bun:test";
import { refreshPublicAppearance } from "../src/services/appearance-bootstrap";
import { DEFAULT_CANVAS_APPEARANCE } from "../src/lib/canvas/agent-appearance";
import { commitPublicAppearance, normalizePublicAppearance, useAppearanceStore } from "../src/stores/use-appearance-store";

test("default and saved legacy Agent names use THQ Video", () => {
    expect(normalizePublicAppearance().canvas?.agentName).toBe("THQ Video");
    expect(normalizePublicAppearance({ canvas: { ...DEFAULT_CANVAS_APPEARANCE, agentName: "影策" } }).canvas?.agentName).toBe("THQ Video");
});

test("host system branding replaces the default Agent name and remains authoritative", () => {
    const appearance = normalizePublicAppearance({
        brandName: "Host Studio",
        logoConfigured: true,
        logoUrl: "/host-logo.png",
        canvas: { ...DEFAULT_CANVAS_APPEARANCE, agentName: "THQ Video" },
    });
    expect(appearance.brandName).toBe("Host Studio");
    expect(appearance.logoUrl).toBe("/host-logo.png");
    expect(appearance.canvas?.agentName).toBe("Host Studio");
});

test("appearance refresh synchronizes a changed Agent name", async () => {
    const saved = normalizePublicAppearance({ canvas: { ...DEFAULT_CANVAS_APPEARANCE, agentName: "星河助手" } });
    await refreshPublicAppearance(async () => saved);
    expect(useAppearanceStore.getState().appearance.canvas?.agentName).toBe("星河助手");
});

test("failed refresh preserves the last saved identity", async () => {
    commitPublicAppearance({ canvas: { ...DEFAULT_CANVAS_APPEARANCE, agentName: "影绘" } });
    await refreshPublicAppearance(async () => {
        throw new Error("offline");
    });
    expect(useAppearanceStore.getState().appearance.canvas?.agentName).toBe("影绘");
});

test("focus and visibility refresh share one request", async () => {
    let resolve!: (value: ReturnType<typeof normalizePublicAppearance>) => void;
    let calls = 0;
    const pending = new Promise<ReturnType<typeof normalizePublicAppearance>>((done) => {
        resolve = done;
    });
    const fetchAppearance = async () => {
        calls++;
        return pending;
    };
    const first = refreshPublicAppearance(fetchAppearance);
    const second = refreshPublicAppearance(fetchAppearance);
    expect(calls).toBe(1);
    resolve(normalizePublicAppearance({ canvas: { ...DEFAULT_CANVAS_APPEARANCE, agentName: "星河助手" } }));
    await Promise.all([first, second]);
    expect(useAppearanceStore.getState().appearance.canvas?.agentName).toBe("星河助手");
});

test("a late refresh cannot overwrite a newer admin save", async () => {
    let resolve!: (value: ReturnType<typeof normalizePublicAppearance>) => void;
    const pending = new Promise<ReturnType<typeof normalizePublicAppearance>>((done) => {
        resolve = done;
    });
    const refresh = refreshPublicAppearance(async () => pending);
    commitPublicAppearance({ canvas: { ...DEFAULT_CANVAS_APPEARANCE, agentName: "最新名称" } });
    resolve(normalizePublicAppearance({ canvas: { ...DEFAULT_CANVAS_APPEARANCE, agentName: "旧名称" } }));
    await refresh;
    expect(useAppearanceStore.getState().appearance.canvas?.agentName).toBe("最新名称");
});
