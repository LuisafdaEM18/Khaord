export type PdfBlock = { heading: string; lines: string[] }

const WIN: Record<string, number> = {
  "á": 0xe1, "é": 0xe9, "í": 0xed, "ó": 0xf3, "ú": 0xfa, "ü": 0xfc, "ñ": 0xf1,
  "Á": 0xc1, "É": 0xc9, "Í": 0xcd, "Ó": 0xd3, "Ú": 0xda, "Ü": 0xdc, "Ñ": 0xd1,
  "¿": 0xbf, "¡": 0xa1, "«": 0xab, "»": 0xbb, "—": 0x97, "–": 0x96, "·": 0xb7,
  "“": 0x93, "”": 0x94, "‘": 0x91, "’": 0x92,
}

const PAGE_W = 595
const PAGE_H = 842
const LEFT = 54
const TOP = 790
const BOTTOM = 54
const WIDTH = 86

function latin(text: string) {
  let out = ""
  for (const char of text) {
    const code = WIN[char] ?? char.charCodeAt(0)
    out += String.fromCharCode(code > 255 ? 63 : code)
  }
  return out.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)")
}

function wrap(text: string) {
  const words = text.replaceAll(/\s+/g, " ").trim().split(" ")
  const lines: string[] = []
  let line = ""
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (next.length > WIDTH && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : [""]
}

function pagesOf(title: string, blocks: PdfBlock[]) {
  const rows: { text: string; size: number; bold: boolean; gap: number }[] = [
    { text: "KHAORD", size: 10, bold: true, gap: 18 },
    { text: title, size: 18, bold: true, gap: 22 },
  ]
  for (const block of blocks) {
    rows.push({ text: block.heading, size: 13, bold: true, gap: 16 })
    for (const line of block.lines.length ? block.lines : ["—"]) {
      for (const part of wrap(line)) rows.push({ text: part, size: 11, bold: false, gap: 15 })
    }
    rows.push({ text: "", size: 11, bold: false, gap: 8 })
  }

  const pages: string[] = []
  let stream = ""
  let y = TOP
  const paint = (row: (typeof rows)[number]) => {
    if (y - row.gap < BOTTOM) {
      pages.push(stream)
      stream = ""
      y = TOP
    }
    if (row.text) {
      const font = row.bold ? "F2" : "F1"
      stream += `BT /${font} ${row.size} Tf ${LEFT} ${y} Td (${latin(row.text)}) Tj ET\n`
    }
    y -= row.gap
  }
  for (const row of rows) paint(row)
  pages.push(stream)
  return pages
}

function buildPdf(title: string, blocks: PdfBlock[]) {
  const streams = pagesOf(title, blocks)
  const objects: string[] = []
  const pageIds: number[] = []
  let id = 5
  for (const stream of streams) {
    const contentId = id + 1
    pageIds.push(id)
    objects.push(`${id} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Contents ${contentId} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >> endobj\n`)
    objects.push(`${contentId} 0 obj << /Length ${stream.length} >> stream\n${stream}endstream endobj\n`)
    id += 2
  }
  const kids = pageIds.map((page) => `${page} 0 R`).join(" ")
  const body = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    `2 0 obj << /Type /Pages /Count ${pageIds.length} /Kids [${kids}] >> endobj\n`,
    "3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj\n",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj\n",
    ...objects,
  ]
  let pdf = "%PDF-1.4\n"
  const offsets = [0]
  for (const object of body) {
    offsets.push(pdf.length)
    pdf += object
  }
  const start = pdf.length
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`
  pdf += `trailer << /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`
  const bytes = new Uint8Array(pdf.length)
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff
  return bytes
}

export function fileSlug(name: string) {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  return slug || "proyecto"
}

/** Saves a text PDF in this browser. Spanish letters use WinAnsi. */
export function downloadPdf(filename: string, title: string, blocks: PdfBlock[]) {
  const url = URL.createObjectURL(new Blob([buildPdf(title, blocks)], { type: "application/pdf" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
