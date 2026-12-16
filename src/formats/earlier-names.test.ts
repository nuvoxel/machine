import { describe, expect, it } from "vitest"
import { markedStock } from "@/domain/nc/stock-markers"
import type { Stock } from "@/domain/stock/stock"
import {
  exportLaserMaterials,
  importLaserMaterials,
} from "./laser-materials/file"
import { carriesPlate, readEnvelope, writeEnvelope } from "./plate-envelope"

/** Files from when the app was called Spinnvill, and posts that still write its markers. */
describe("files with the app's earlier name", () => {
  const body = "G21 G90\nM2\n"
  const payload = { name: "Plate 1" }
  const fallback: Stock = {
    id: "stock",
    name: "Stock",
    material: "Aluminum",
    color: "#cccccc",
    width: 10,
    depth: 10,
    height: 10,
  }

  it("exports a plate under the new name and reads it under either", () => {
    const written = writeEnvelope(body, 10, payload)
    expect(written).toMatch(/^;@NUVOXEL\|BEGIN\|/)
    expect(written).not.toMatch(/spinnvill/i)
    const earlier = written.replaceAll(";@NUVOXEL|", ";@SPINNVILL|")
    for (const source of [written, earlier]) {
      expect(carriesPlate(source)).toBe(true)
      expect(readEnvelope(source)).toEqual({ version: 10, payload, body })
    }
  })

  it("refuses a plate whose comments mix the two names", () => {
    const mixed = writeEnvelope(body, 10, payload).replace(
      ";@NUVOXEL|DATA|",
      ";@SPINNVILL|DATA|"
    )
    expect(() => readEnvelope(mixed)).toThrow()
  })

  it("reads a post's stock markers under either name", () => {
    const stock = (name: string) =>
      markedStock(
        [
          `;@${name}|STOCK|width=100|depth=80|height=12`,
          `;@${name}|WORK_ORIGIN|x=0|y=0|z=12`,
        ],
        "part.nc",
        fallback
      )
    expect(stock("NUVOXEL")).not.toBeNull()
    expect(stock("SPINNVILL")).toEqual(stock("NUVOXEL"))
  })

  it("imports a laser material library saved under the earlier name", () => {
    const written = exportLaserMaterials([])
    expect(written).not.toMatch(/spinnvill/i)
    const earlier = written.replace(
      "nuvoxel-machines-laser-materials",
      "spinnvill-laser-materials"
    )
    expect(earlier).not.toBe(written)
    expect(importLaserMaterials(earlier)).toEqual(importLaserMaterials(written))
  })
})
