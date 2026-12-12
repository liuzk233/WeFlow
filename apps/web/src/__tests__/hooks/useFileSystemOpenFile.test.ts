import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFileSystem } from "../../hooks/useFileSystem";
import { LAST_FILE_KEY } from "../../hooks/useFileSystemHelpers";
import { buildMarkdownFileContent } from "../../utils/markdownFileMeta";

const mocks = vi.hoisted(() => ({
  fileStoreState: {
    currentFile: null,
    isDirty: false,
    setCurrentFile: vi.fn(),
    setIsRestoring: vi.fn(),
    setLastSavedContent: vi.fn(),
    setIsDirty: vi.fn(),
  },
  editorStoreState: { setMarkdown: vi.fn() },
  themeStoreState: {
    themeId: "default",
    themeName: "默认主题",
    selectTheme: vi.fn(),
  },
}));

vi.mock("../../hooks/useFileSystemEffects", () => ({
  useFileSystemEffects: vi.fn(),
}));

vi.mock("../../storage/StorageContext", () => ({
  useStorageContext: () => ({ adapter: null, ready: false, type: "indexeddb" }),
}));

vi.mock("../../store/fileStore", () => ({
  useFileStore: Object.assign(() => mocks.fileStoreState, {
    getState: () => mocks.fileStoreState,
  }),
}));

vi.mock("../../store/editorStore", () => ({
  useEditorStore: () => mocks.editorStoreState,
}));

vi.mock("../../store/themeStore", () => ({
  useThemeStore: Object.assign(() => mocks.themeStoreState, {
    getState: () => mocks.themeStoreState,
  }),
}));

describe("useFileSystem openFile 标题", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.removeItem(LAST_FILE_KEY);
  });

  it.each([
    ["清晰指南.md", "新文章", "清晰指南"],
    ["产品_需求.md", "产品/需求", "产品/需求"],
  ])("打开 %s 时解析标题", async (name, frontmatterTitle, expected) => {
    const content = buildMarkdownFileContent({
      body: "# 正文",
      theme: "default",
      themeName: "默认主题",
      title: frontmatterTitle,
    });
    const readFile = vi.fn(async () => ({ success: true, content }));
    vi.stubGlobal("electron", { fs: { readFile } });

    const date = new Date("2026-06-04T00:00:00.000Z");
    const file = {
      name,
      path: `/workspace/${name}`,
      createdAt: date,
      updatedAt: date,
      size: content.length,
      title: "新文章",
    };
    const { result } = renderHook(() => useFileSystem());

    await act(async () => {
      await result.current.openFile(file);
    });

    expect(readFile).toHaveBeenCalledWith(file.path);
    expect(mocks.fileStoreState.setCurrentFile).toHaveBeenCalledWith({
      ...file,
      title: expected,
    });
  });
});
