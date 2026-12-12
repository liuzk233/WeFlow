import { describe, expect, it } from "vitest";
import {
  convertAdapterFilesToTreeItems,
  convertToTreeItems,
} from "../../hooks/useFileSystemHelpers";

const updatedAt = "2026-06-04T00:00:00.000Z";
const titleCases = [
  ["清晰指南.md", "新文章", "清晰指南"],
  ["产品_需求.md", "产品/需求", "产品/需求"],
  ["新文章 (2).md", "新文章", "新文章"],
];

describe("convertToTreeItems", () => {
  it.each(titleCases)("解析 %s 的显示标题", (name, title, expected) => {
    const [item] = convertToTreeItems([
      {
        name,
        path: `/workspace/${name}`,
        createdAt: updatedAt,
        updatedAt,
        title,
      },
    ]);

    expect(item).toMatchObject({ isDirectory: false, title: expected });
  });
});

describe("convertAdapterFilesToTreeItems", () => {
  it.each(titleCases)("解析 %s 的显示标题", (name, title, expected) => {
    const [item] = convertAdapterFilesToTreeItems([
      { name, path: name, updatedAt, meta: { title } },
    ]);

    expect(item).toMatchObject({ isDirectory: false, title: expected });
  });
});
