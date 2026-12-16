import { describe, expect, it } from "vitest"
import docs from "../../../docs/fillapanel.md?raw"
import { PanelInfoSchema } from "./fillapanel"

/** The answer docs/fillapanel.md shows for GET /info. */
const documented = (): Record<string, unknown> => {
  const section = docs.slice(docs.indexOf("### `GET /info`"))
  const json = /```json\n([\s\S]*?)```/.exec(section)?.[1]
  return JSON.parse(json ?? "null") as Record<string, unknown>
}

describe("PanelInfoSchema", () => {
  it("reads the documented answer, under the panel's name now and before", () => {
    for (const product of ["NuVoxel Panel", "FillaPanel"])
      expect(
        PanelInfoSchema.safeParse({ ...documented(), product }).success
      ).toBe(true)
  })

  it("refuses another device", () => {
    expect(
      PanelInfoSchema.safeParse({ ...documented(), product: "Other" }).success
    ).toBe(false)
  })
})
