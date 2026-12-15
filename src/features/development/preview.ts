import type { CodeFile } from "./api"

export type PreviewDocument = {
  html: string
  kind: "app" | "html" | "landing"
  screens: string[]
  saved: string[]
}

type Literal = string | number | boolean | Literal[] | { [key: string]: Literal }

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char)
}

function normalizePath(path: string) {
  const parts: string[] = []
  for (const part of path.replace(/\\/g, "/").split("/")) {
    if (!part || part === ".") continue
    if (part === "..") parts.pop()
    else parts.push(part)
  }
  return parts.join("/")
}

function isServerSource(path: string, content: string) {
  if (/(^|\/)backend\//i.test(path)) return true
  if (/(^|\/)server\.(jsx|tsx|js|ts|mjs|cjs)$/i.test(path)) return true
  return /^\s*import\s[\s\S]{0,240}?from\s+['"](express|cors|dotenv|fs|node:|pg|fastify|koa)['"]/m.test(content)
}

function isScreen(path: string, content: string) {
  if (isServerSource(path, content) || !/\.(jsx|tsx)$/i.test(path)) return false
  return /<[A-Za-z]/.test(content)
}

function sliceBlock(source: string, open: number, openChar: string, closeChar: string) {
  let depth = 0
  let quote = ""
  for (let i = open; i < source.length; i++) {
    const char = source[i] ?? ""
    if (quote) {
      if (char === "\\") {
        i += 1
        continue
      }
      if (char === quote) quote = ""
      continue
    }
    if (char === "'" || char === '"' || char === "`") {
      quote = char
      continue
    }
    if (char === openChar) depth += 1
    else if (char === closeChar) {
      depth -= 1
      if (depth === 0) return source.slice(open, i + 1)
    }
  }
  return ""
}

function parseLiteral(source: string, at: { i: number }): Literal | undefined {
  while (/\s/.test(source[at.i] ?? "")) at.i += 1
  const char = source[at.i] ?? ""
  if (char === "'" || char === '"') {
    const quote = char
    at.i += 1
    let value = ""
    while (at.i < source.length && source[at.i] !== quote) {
      if (source[at.i] === "\\") at.i += 1
      value += source[at.i] ?? ""
      at.i += 1
    }
    at.i += 1
    return value
  }
  if (char === "{") {
    const block = sliceBlock(source, at.i, "{", "}")
    if (!block) return undefined
    at.i += block.length
    const object: { [key: string]: Literal } = {}
    const inner = { i: 1 }
    while (inner.i < block.length - 1) {
      while (/[\s,]/.test(block[inner.i] ?? "")) inner.i += 1
      if (inner.i >= block.length - 1) break
      const keyMatch = block.slice(inner.i).match(/^(?:([A-Za-z_$][\w$]*)|['"]([^'"]+)['"])\s*:/)
      if (!keyMatch) break
      const key = keyMatch[1] || keyMatch[2] || ""
      inner.i += keyMatch[0].length
      const value = parseLiteral(block, inner)
      if (key && value !== undefined) object[key] = value
      while (inner.i < block.length && block[inner.i] !== "," && block[inner.i] !== "}") inner.i += 1
    }
    return object
  }
  if (char === "[") {
    const block = sliceBlock(source, at.i, "[", "]")
    if (!block) return undefined
    at.i += block.length
    const items: Literal[] = []
    const inner = { i: 1 }
    while (inner.i < block.length - 1) {
      while (/[\s,]/.test(block[inner.i] ?? "")) inner.i += 1
      if (inner.i >= block.length - 1) break
      const value = parseLiteral(block, inner)
      if (value !== undefined) items.push(value)
      while (inner.i < block.length && block[inner.i] !== "," && block[inner.i] !== "]") inner.i += 1
    }
    return items
  }
  if (/[-\d.]/.test(char)) {
    const match = source.slice(at.i).match(/^-?\d+(?:\.\d+)?/)
    if (!match) return undefined
    at.i += match[0].length
    return Number(match[0])
  }
  if (source.startsWith("true", at.i)) {
    at.i += 4
    return true
  }
  if (source.startsWith("false", at.i)) {
    at.i += 5
    return false
  }
  const ident = source.slice(at.i).match(/^[A-Za-z_$][\w$.]*/)
  if (!ident) return undefined
  at.i += ident[0].length
  while (/\s/.test(source[at.i] ?? "")) at.i += 1
  if (source[at.i] === "(") {
    const call = sliceBlock(source, at.i, "(", ")")
    at.i += call.length || 1
    return undefined
  }
  return { __ref: ident[0] }
}

const UNITLESS = new Set(["flex", "opacity", "zIndex", "fontWeight", "order", "flexGrow", "flexShrink"])
const SKIP_STYLE = new Set([
  "shadowColor",
  "shadowOffset",
  "shadowOpacity",
  "shadowRadius",
  "elevation",
  "textShadowColor",
  "textShadowOffset",
  "textShadowRadius",
])

const SIDES: Record<string, [string, string]> = {
  paddingHorizontal: ["padding-left", "padding-right"],
  paddingVertical: ["padding-top", "padding-bottom"],
  marginHorizontal: ["margin-left", "margin-right"],
  marginVertical: ["margin-top", "margin-bottom"],
}

function withAlpha(color: string, opacity: number) {
  if (opacity >= 1) return color
  return `color-mix(in srgb, ${color} ${Math.round(opacity * 100)}%, transparent)`
}

function offsetOf(value: Literal | undefined) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { x: 0, y: 2 }
  return {
    x: typeof value.width === "number" ? value.width : 0,
    y: typeof value.height === "number" ? value.height : 2,
  }
}

function toCss(value: { [key: string]: Literal }): string {
  const rules: string[] = []
  const flex = ["flex", "flexDirection", "justifyContent", "alignItems", "flexWrap", "gap"].some((key) => key in value)
  if (flex && !("display" in value)) rules.push("display:flex")
  if (flex && !("flexDirection" in value)) rules.push("flex-direction:column")
  if ("shadowColor" in value || "shadowOpacity" in value || "elevation" in value) {
    const color = typeof value.shadowColor === "string" ? value.shadowColor : "#000"
    const opacity = typeof value.shadowOpacity === "number" ? value.shadowOpacity : 0.18
    const radius = typeof value.shadowRadius === "number" ? value.shadowRadius : typeof value.elevation === "number" ? value.elevation : 6
    const offset = offsetOf(value.shadowOffset)
    rules.push(`box-shadow:${offset.x}px ${offset.y}px ${radius}px ${withAlpha(color, opacity)}`)
  }
  if ("textShadowColor" in value || "textShadowRadius" in value) {
    const color = typeof value.textShadowColor === "string" ? value.textShadowColor : "rgba(0,0,0,.25)"
    const radius = typeof value.textShadowRadius === "number" ? value.textShadowRadius : 4
    const offset = offsetOf(value.textShadowOffset)
    rules.push(`text-shadow:${offset.x}px ${offset.y}px ${radius}px ${color}`)
  }
  let hasBorder = false
  for (const [key, item] of Object.entries(value)) {
    if (key === "__ref" || SKIP_STYLE.has(key)) continue
    if (typeof item !== "string" && typeof item !== "number" && typeof item !== "boolean") continue
    if (key === "flex" && (item === 1 || item === "1")) {
      rules.push("flex:1 1 auto", "min-width:0", "min-height:100%")
      continue
    }
    const css = typeof item === "number" && !UNITLESS.has(key) ? `${item}px` : String(item)
    if (key === "borderWidth" || key === "borderColor" || key === "borderTopWidth" || key === "borderBottomWidth") hasBorder = true
    const pair = SIDES[key]
    if (pair) {
      rules.push(`${pair[0]}:${css}`, `${pair[1]}:${css}`)
      continue
    }
    const prop = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
    rules.push(`${prop}:${css}`)
  }
  if (hasBorder) rules.push("border-style:solid")
  return rules.join(";")
}

function styleMaps(source: string) {
  const styles: Record<string, string> = {}
  const pattern = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:StyleSheet\.create\s*\(\s*)?\{/g
  for (const match of source.matchAll(pattern)) {
    const name = match[1] ?? ""
    const open = (match.index ?? 0) + match[0].length - 1
    const block = sliceBlock(source, open, "{", "}")
    const parsed = parseLiteral(block, { i: 0 })
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue
    for (const [key, value] of Object.entries(parsed)) {
      if (!value || typeof value !== "object" || Array.isArray(value) || "__ref" in value) continue
      const css = toCss(value)
      if (!css) continue
      styles[`${name}.${key}`] = css
      styles[key] = css
    }
  }
  return styles
}

function cssFromLiteral(value: Literal | undefined, styles: Record<string, string>): string {
  if (value == null) return ""
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return ""
  if (Array.isArray(value)) return value.map((item) => cssFromLiteral(item, styles)).filter(Boolean).join(";")
  if ("__ref" in value && typeof value.__ref === "string") return styles[value.__ref] ?? ""
  return toCss(value)
}

function styleFromExpr(expr: string, styles: Record<string, string>) {
  const trimmed = expr.trim()
  if (styles[trimmed]) return styles[trimmed]
  const parsed = parseLiteral(trimmed, { i: 0 })
  return cssFromLiteral(parsed, styles)
}

const TAGS: Record<string, string> = {
  view: "div",
  text: "p",
  image: "img",
  scrollview: "div",
  safeareaview: "div",
  keyboardavoidingview: "div",
  touchableopacity: "button",
  touchablehighlight: "button",
  pressable: "button",
  button: "button",
  textinput: "input",
  flatlist: "div",
}

function htmlTag(name: string) {
  const leaf = name.split(".").pop()?.toLowerCase() ?? "div"
  if (TAGS[leaf]) return TAGS[leaf]
  if (name[0] === name[0]?.toUpperCase()) return "div"
  return leaf
}

function convertMarkup(markup: string, styles: Record<string, string>) {
  let i = 0
  const char = () => markup[i] ?? ""
  const starts = (text: string) => markup.startsWith(text, i)
  const skipWs = () => {
    while (/\s/.test(char())) i += 1
  }

  function parseNodes(stopAtClose: boolean): string {
    let html = ""
    while (i < markup.length) {
      if (stopAtClose && starts("</")) break
      if (char() === "<") html += parseElement()
      else if (char() === "{") html += parseBraces()
      else html += parseText()
    }
    return html
  }

  function parseText() {
    const start = i
    while (i < markup.length && char() !== "<" && char() !== "{") i += 1
    return escapeHtml(markup.slice(start, i))
  }

  function parseBraces() {
    const block = sliceBlock(markup, i, "{", "}")
    if (!block) {
      i += 1
      return ""
    }
    i += block.length
    const inner = block.slice(1, -1).trim()
    if (inner.startsWith("/*")) return ""
    const quoted = inner.match(/^(['"])([\s\S]*)\1$/)
    if (quoted) return escapeHtml(quoted[2] ?? "")
    return jsxOnly(inner, styles)
  }

  function parseElement() {
    if (!starts("<") || starts("</")) return ""
    if (starts("<>")) {
      i += 2
      const kids = parseNodes(true)
      if (starts("</>")) i += 3
      return kids
    }
    i += 1
    const nameMatch = markup.slice(i).match(/^[A-Za-z][\w.]*/)
    if (!nameMatch) return ""
    const name = nameMatch[0]
    i += name.length
    const attrs: string[] = []
    let title = ""
    let styleCss = ""
    while (i < markup.length && char() !== ">" && !starts("/>")) {
      skipWs()
      if (char() === ">" || starts("/>")) break
      if (char() === "{") {
        parseBraces()
        continue
      }
      const attr = markup.slice(i).match(/^[A-Za-z_:][\w:.-]*/)
      if (!attr) {
        i += 1
        continue
      }
      const attrName = attr[0]
      i += attrName.length
      skipWs()
      if (char() !== "=") continue
      i += 1
      skipWs()
      if (char() === '"' || char() === "'") {
        const quote = char()
        i += 1
        const start = i
        while (i < markup.length && char() !== quote) {
          if (char() === "\\") i += 1
          i += 1
        }
        const value = markup.slice(start, i)
        if (char() === quote) i += 1
        keepAttr(attrName, value, name, attrs, (text) => {
          title = text
        })
        continue
      }
      if (char() === "{") {
        const block = sliceBlock(markup, i, "{", "}")
        i += block.length || 1
        const inner = block.slice(1, -1).trim()
        if (attrName === "style" || attrName === "contentContainerStyle") {
          const css = styleFromExpr(inner, styles)
          if (css) styleCss = styleCss ? `${styleCss};${css}` : css
          continue
        }
        if (attrName === "onPress" || attrName === "onClick") {
          const route = inner.match(/navigate\(\s*['"]([^'"]+)['"]/)
          if (route?.[1]) attrs.push(`data-go="${escapeHtml(route[1])}"`)
          continue
        }
        if (attrName === "source") {
          const uri = inner.match(/uri\s*:\s*['"]([^'"]+)['"]/)
          if (uri?.[1]) attrs.push(`src="${escapeHtml(uri[1])}"`)
          continue
        }
        const quotedAttr = inner.match(/^(['"])([\s\S]*)\1$/)
        if (quotedAttr?.[2]) keepAttr(attrName, quotedAttr[2], name, attrs, (text) => {
          title = text
        })
      }
    }
    if (styleCss) attrs.push(`style="${escapeHtml(styleCss)}"`)
    const selfClosing = starts("/>")
    if (selfClosing) i += 2
    else if (char() === ">") i += 1
    const tag = htmlTag(name)
    let kids = ""
    if (!selfClosing && tag !== "img" && tag !== "input") {
      kids = parseNodes(true)
      if (starts("</")) {
        const end = markup.indexOf(">", i)
        if (end >= 0) i = end + 1
      }
    }
    if (title && !kids.trim()) kids = escapeHtml(title)
    const attributes = attrs.length ? ` ${attrs.join(" ")}` : ""
    if (tag === "img" || tag === "input") return `<${tag}${attributes}>`
    return `<${tag}${attributes}>${kids}</${tag}>`
  }

  return parseNodes(false)
}

function keepAttr(name: string, value: string, tagName: string, attrs: string[], setTitle: (text: string) => void) {
  if (name === "title" && htmlTag(tagName) === "button") {
    setTitle(value)
    return
  }
  const mapped = name === "className" ? "class" : name === "htmlFor" ? "for" : name
  if (mapped.startsWith("on") || mapped === "style" || mapped === "source") return
  const allowed = new Set(["class", "for", "id", "src", "alt", "href", "placeholder", "type", "value", "disabled"])
  if (mapped === "name" && htmlTag(tagName) === "input") attrs.push(`name="${escapeHtml(value)}"`)
  if (!allowed.has(mapped) && !mapped.startsWith("aria-") && !mapped.startsWith("data-")) return
  attrs.push(`${mapped}="${escapeHtml(value)}"`)
}

function sliceElement(source: string, start: number) {
  let i = start
  let depth = 0
  let quote = ""
  while (i < source.length) {
    const char = source[i] ?? ""
    if (quote) {
      if (char === "\\") {
        i += 2
        continue
      }
      if (char === quote) quote = ""
      i += 1
      continue
    }
    if (char === "'" || char === '"') {
      quote = char
      i += 1
      continue
    }
    if (source.startsWith("</", i)) {
      const end = source.indexOf(">", i)
      if (end < 0) return ""
      depth -= 1
      i = end + 1
      if (depth === 0) return source.slice(start, i)
      continue
    }
    if (char === "<") {
      depth += 1
      i += 1
      continue
    }
    if (char === ">" && source[i - 1] === "/") {
      depth -= 1
      i += 1
      if (depth === 0) return source.slice(start, i)
      continue
    }
    i += 1
  }
  return ""
}

function mainMarkup(source: string) {
  const chunks: string[] = []
  for (const match of source.matchAll(/return\s*\(/g)) {
    const open = source.indexOf("(", match.index ?? 0)
    const block = sliceBlock(source, open, "(", ")")
    const inner = block.slice(1, -1)
    if (inner.includes("<")) chunks.push(inner)
  }
  for (const match of source.matchAll(/return\s*</g)) {
    const start = (match.index ?? 0) + match[0].length - 1
    const element = sliceElement(source, start)
    if (element.includes("<")) chunks.push(element)
  }
  chunks.sort((a, b) => b.length - a.length)
  return chunks[0] ?? ""
}

function jsxOnly(source: string, styles: Record<string, string>) {
  let html = ""
  let i = 0
  while (i < source.length) {
    const at = source.slice(i).search(/<[A-Za-z]/)
    if (at < 0) break
    i += at
    const element = sliceElement(source, i)
    if (!element) break
    html += convertMarkup(element, styles)
    i += element.length
  }
  return html
}

function visible(html: string) {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().length >= 24
}

function screenLabel(path: string) {
  const base = (path.split("/").pop() ?? path).replace(/\.(jsx|tsx)$/i, "")
  const key = base.replace(/Screen$/i, "").toLowerCase()
  const names: Record<string, string> = {
    app: "Inicio",
    home: "Inicio",
    register: "Registro",
    registro: "Registro",
    swipe: "Descubrir",
    map: "Mapa",
    mapa: "Mapa",
    chat: "Chat",
    profile: "Perfil",
    perfil: "Perfil",
    profileedit: "Editar perfil",
    privacy: "Privacidad",
    matches: "Matches",
  }
  return names[key] ?? base.replace(/Screen$/i, "").replace(/([a-z])([A-Z])/g, "$1 $2")
}

function rank(path: string) {
  if (/(^|\/)App\.(jsx|tsx)$/i.test(path)) return 0
  if (/home|inicio/i.test(path)) return 1
  return 2
}

function routeName(path: string) {
  const base = (path.split("/").pop() ?? "Home").replace(/\.(jsx|tsx)$/i, "")
  return base.replace(/Screen$/i, "") || "Home"
}

function htmlPage(title: string, screens: { id: string; label: string; html: string; route: string }[], css: string) {
  const nav =
    screens.length > 1
      ? `<nav class="khaord-nav">${screens
          .map(
            (screen, index) =>
              `<button type="button" data-screen="${screen.id}" data-route="${escapeHtml(screen.route)}" aria-pressed="${index === 0 ? "true" : "false"}">${escapeHtml(screen.label)}</button>`,
          )
          .join("")}</nav>`
      : ""
  const panels = screens
    .map(
      (screen, index) =>
        `<section data-panel="${screen.id}" data-route="${escapeHtml(screen.route)}"${index === 0 ? "" : " hidden"}>${screen.html}</section>`,
    )
    .join("\n")
  const script =
    screens.length > 1
      ? `<script>
function khaordShow(route) {
  var panel = document.querySelector('[data-panel][data-route="' + route + '"]');
  if (!panel) return;
  document.querySelectorAll("[data-panel]").forEach(function (item) { item.hidden = item !== panel; });
  document.querySelectorAll("[data-screen]").forEach(function (item) {
    item.setAttribute("aria-pressed", item.getAttribute("data-route") === route ? "true" : "false");
  });
  window.scrollTo(0, 0);
}
document.querySelectorAll("[data-screen]").forEach(function (button) {
  button.addEventListener("click", function () { khaordShow(button.getAttribute("data-route")); });
});
document.querySelectorAll("[data-go]").forEach(function (button) {
  button.addEventListener("click", function () { khaordShow(button.getAttribute("data-go")); });
});
</script>`
      : ""
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{margin:0;background:#fff;color:#111;font-family:system-ui,sans-serif}
  section[data-panel][hidden]{display:none}
  section[data-panel]:not([hidden]){min-height:calc(100svh - 58px);display:flex;flex-direction:column}
  section[data-panel] > *{flex:1;width:100%}
  section[data-panel] p{margin:0;display:block}
  section[data-panel] button{font:inherit;color:inherit;text-align:left;cursor:pointer;width:100%;border-style:solid;border-width:0;background:transparent}
  section[data-panel] img{display:block;object-fit:cover;max-width:100%;background:#f6e7eb}
  section[data-panel] input,section[data-panel] textarea{font:inherit;width:100%;box-sizing:border-box}
  .khaord-nav{display:flex;gap:8px;overflow:auto;position:sticky;top:0;z-index:2;padding:12px;background:#0e1216}
  .khaord-nav button{width:auto;border:1px solid #2a3340;background:#151b22;color:#f4f7f8;border-radius:999px;padding:8px 14px;cursor:pointer;white-space:nowrap}
  .khaord-nav button[aria-pressed="true"]{background:#f4f7f8;color:#111}
  ${css.replace(/<\/style/gi, "<\\/style")}
</style>
</head>
<body>
${nav}
${panels}
${script}
</body>
</html>`
}

function landing(name: string, summary: string) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(name)}</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#080b0e;color:#f4f7f8;font-family:system-ui,sans-serif}
  main{max-width:640px;padding:64px 28px;text-align:center}
  .logo{margin:0;font-size:clamp(2.4rem,6vw,4rem);font-weight:750;letter-spacing:-.04em}
  p{margin:18px 0 0;color:#9aa8b0;font-size:1.05rem;line-height:1.5}
</style>
</head>
<body>
<main>
  <h1 class="logo">${escapeHtml(name)}</h1>
  <p>${escapeHtml(summary || "Vista de desarrollo.")}</p>
</main>
</body>
</html>`
}

/** An HTML page drawn from the screens. The original source stays in the build for export. */
export function buildPreview(name: string, summary: string, files: CodeFile[]): PreviewDocument {
  const stored = files.map((file) => ({ path: normalizePath(file.path), content: file.content }))
  const screens = stored.filter((file) => isScreen(file.path, file.content)).sort((a, b) => rank(a.path) - rank(b.path) || a.path.localeCompare(b.path))
  const css = stored
    .filter((file) => /\.css$/i.test(file.path))
    .map((file) => file.content)
    .join("\n")
  const saved = stored.map((file) => file.path)
  const usedLabels = new Set<string>()
  const drawn = screens
    .map((file, index) => {
      try {
        const html = convertMarkup(mainMarkup(file.content), styleMaps(file.content))
        if (!visible(html)) return null
        let label = screenLabel(file.path)
        while (usedLabels.has(label)) label = `${label} · ${file.path.split("/").pop()}`
        usedLabels.add(label)
        return { id: `s${index}`, label, html, path: file.path, route: routeName(file.path) }
      } catch {
        return null
      }
    })
    .filter((screen): screen is { id: string; label: string; html: string; path: string; route: string } => screen !== null)
  if (drawn.length > 0) {
    return { html: htmlPage(name, drawn, css), kind: "app", screens: drawn.map((screen) => screen.path), saved }
  }
  const pageFile = stored.find((file) => /(^|\/)index\.html$/i.test(file.path))
  if (pageFile && /<body[\s>]/i.test(pageFile.content) && pageFile.content.length > 80 && !/type=["']module["']/.test(pageFile.content)) {
    return { html: pageFile.content, kind: "html", screens: [pageFile.path], saved }
  }
  return { html: landing(name, summary), kind: "landing", screens: [], saved }
}

export function homeHtml(name: string, summary: string, files: CodeFile[]) {
  return buildPreview(name, summary, files).html
}
