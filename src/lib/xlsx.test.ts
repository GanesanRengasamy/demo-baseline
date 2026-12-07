import { describe, expect, it } from 'vitest'
import { crc32, escapeXml, toXlsx } from './xlsx'

const text = (b: Uint8Array) => new TextDecoder().decode(b)

describe('xlsx', () => {
  it('computes CRC32', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })

  it('escapes XML', () => {
    expect(escapeXml('a<b>&"c\u0001')).toBe('a&lt;b&gt;&amp;&quot;c')
  })

  it('writes a zip with the required parts and cells', () => {
    const bytes = toXlsx(['ID', 'Notes'], [[1, 'a & <b>'], [2, '']])
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    expect(dv.getUint32(0, true)).toBe(0x04034b50)
    expect(dv.getUint32(bytes.length - 22, true)).toBe(0x06054b50)
    expect(dv.getUint16(bytes.length - 22 + 10, true)).toBe(5)
    const s = text(bytes)
    for (const n of ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/worksheets/sheet1.xml']) {
      expect(s).toContain(n)
    }
    expect(s).toContain('<c r="A1" t="inlineStr"><is><t xml:space="preserve">ID</t></is></c>')
    expect(s).toContain('<c r="A2"><v>1</v></c>')
    expect(s).toContain('a &amp; &lt;b&gt;')
  })

  it('writes only the header for no rows', () => {
    expect(text(toXlsx(['ID'], []))).toContain('<row r="1">')
  })
})
