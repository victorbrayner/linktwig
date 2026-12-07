// Gera a pasta dist/ a partir de site.config.json, src/, icons/ e assets/.
//
//   node scripts/build.mjs                  gera dist/
//   node scripts/build.mjs --check          só valida a configuração
//   node scripts/build.mjs --config arq.json usa outro arquivo de configuração
//
// Sem dependências: só Node 20+.

import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises"
import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
export const DIST = path.join(ROOT, "dist")
const SRC = path.join(ROOT, "src")
const ICONS = path.join(ROOT, "icons")

const DEFAULT_STRINGS = {
  newTab: "abre em nova aba",
  skipLink: "Pular para o conteúdo principal",
  linksLabel: "Links e redes sociais",
}

const SIZES = { "1x1": [1, 1], "2x1": [2, 1], "2x2": [2, 2] }
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const BRAND_KEYWORDS = ["accent", "mono", "instagram"]
const URL_PATTERN = /^(https?:\/\/|mailto:|tel:)/

const KEYS = {
  root: ["$schema", "lang", "siteUrl", "profile", "seo", "theme", "background", "strings", "links"],
  background: ["snake", "cursor"],
  profile: ["name", "bio", "image", "imageAlt"],
  seo: ["title", "description", "keywords", "shareImage"],
  theme: ["accent"],
  strings: Object.keys(DEFAULT_STRINGS),
  link: ["title", "subtitle", "url", "icon", "size", "brand", "cta", "featured", "ariaLabel"],
}

// ---------- configuração ----------

export async function loadConfig(configPath) {
  let file = configPath ? path.resolve(configPath) : path.join(ROOT, "site.config.json")
  const notes = []
  if (!configPath && !existsSync(file)) {
    file = path.join(ROOT, "site.config.example.json")
    notes.push(
      "site.config.json não existe; usando site.config.example.json. Copie o exemplo para site.config.json e edite com os seus dados.",
    )
  }
  let text
  try {
    text = await readFile(file, "utf8")
  } catch {
    throw new BuildError([`Não foi possível ler ${path.relative(ROOT, file)}.`])
  }
  // alguns editores do Windows salvam com BOM, que o JSON.parse não aceita
  text = text.replace(/^\uFEFF/, "")
  try {
    return { config: JSON.parse(text), file, notes }
  } catch (err) {
    throw new BuildError([`${path.relative(ROOT, file)} não é um JSON válido: ${err.message}`])
  }
}

export class BuildError extends Error {
  constructor(errors) {
    super(errors.join("\n"))
    this.errors = errors
  }
}

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v)
const isText = (v) => typeof v === "string" && v.trim() !== ""

function unknownKeys(obj, allowed, where, errors) {
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) {
      errors.push(`${where}: campo desconhecido "${key}". Campos aceitos: ${allowed.join(", ")}.`)
    }
  }
}

export async function validate(config) {
  const errors = []
  const warnings = []
  const icons = await listIcons()

  if (!isObject(config)) return { errors: ["A configuração precisa ser um objeto JSON."], warnings }
  unknownKeys(config, KEYS.root, "configuração", errors)

  if (config.lang !== undefined && !isText(config.lang))
    errors.push(`"lang" precisa ser um texto, como "pt-BR".`)
  if (config.siteUrl !== undefined && !/^https?:\/\/\S+$/.test(config.siteUrl ?? "")) {
    errors.push(`"siteUrl" precisa começar com http:// ou https://.`)
  }

  const p = config.profile
  if (!isObject(p)) errors.push(`"profile" é obrigatório.`)
  else {
    unknownKeys(p, KEYS.profile, "profile", errors)
    if (!isText(p.name)) errors.push(`"profile.name" é obrigatório.`)
    if (typeof p.bio !== "string") errors.push(`"profile.bio" é obrigatório (pode ser vazio: "").`)
    checkAsset(p.image, "profile.image", errors, true)
  }

  const s = config.seo
  if (!isObject(s)) errors.push(`"seo" é obrigatório.`)
  else {
    unknownKeys(s, KEYS.seo, "seo", errors)
    if (!isText(s.title)) errors.push(`"seo.title" é obrigatório.`)
    if (!isText(s.description)) errors.push(`"seo.description" é obrigatório.`)
    if (s.keywords !== undefined && !(Array.isArray(s.keywords) && s.keywords.every(isText))) {
      errors.push(`"seo.keywords" precisa ser uma lista de textos.`)
    }
    checkAsset(s.shareImage, "seo.shareImage", errors, false)
  }

  const t = config.theme
  if (!isObject(t)) errors.push(`"theme" é obrigatório.`)
  else {
    unknownKeys(t, KEYS.theme, "theme", errors)
    if (!HEX.test(t.accent ?? ""))
      errors.push(`"theme.accent" precisa ser uma cor hexadecimal, como "#f97316".`)
  }

  if (config.background !== undefined) {
    if (!isObject(config.background)) errors.push(`"background" precisa ser um objeto.`)
    else {
      unknownKeys(config.background, KEYS.background, "background", errors)
      for (const key of KEYS.background) {
        const value = config.background[key]
        if (value !== undefined && typeof value !== "boolean") {
          errors.push(`"background.${key}" precisa ser true ou false.`)
        }
      }
    }
  }

  if (config.strings !== undefined) {
    if (!isObject(config.strings)) errors.push(`"strings" precisa ser um objeto.`)
    else unknownKeys(config.strings, KEYS.strings, "strings", errors)
  }

  if (!Array.isArray(config.links) || config.links.length === 0) {
    errors.push(`"links" precisa ter pelo menos um card.`)
  } else {
    config.links.forEach((link, i) => {
      const where = `links[${i}]${isText(link?.title) ? ` ("${link.title}")` : ""}`
      if (!isObject(link)) return errors.push(`${where}: cada card precisa ser um objeto.`)
      unknownKeys(link, KEYS.link, where, errors)
      if (!isText(link.title)) errors.push(`${where}: "title" é obrigatório.`)
      if (!URL_PATTERN.test(link.url ?? "")) {
        errors.push(`${where}: "url" precisa começar com https://, http://, mailto: ou tel:.`)
      }
      if (!isText(link.icon)) errors.push(`${where}: "icon" é obrigatório.`)
      else if (!icons.includes(link.icon)) {
        errors.push(
          `${where}: o ícone "${link.icon}" não existe em icons/. Disponíveis: ${icons.join(", ")}.`,
        )
      }
      if (link.size !== undefined && !SIZES[link.size]) {
        errors.push(`${where}: "size" precisa ser "1x1", "2x1" ou "2x2".`)
      }
      if (
        link.brand !== undefined &&
        !HEX.test(link.brand) &&
        !BRAND_KEYWORDS.includes(link.brand)
      ) {
        errors.push(
          `${where}: "brand" precisa ser uma cor hexadecimal ou um de: ${BRAND_KEYWORDS.join(", ")}.`,
        )
      }
      if (link.featured !== undefined && typeof link.featured !== "boolean") {
        errors.push(`${where}: "featured" precisa ser true ou false.`)
      }
      if (link.featured && link.size !== "2x2") {
        warnings.push(`${where}: card de destaque fica melhor com "size": "2x2".`)
      }
    })

    if (errors.length === 0) {
      const sizes = config.links.map((l) => SIZES[l.size ?? "1x1"])
      const desktop = countHoles(sizes, 4)
      // no celular (2 colunas) o 2x2 vira 2x1
      const mobile = countHoles(
        sizes.map(([w, h]) => [w, w === 2 && h === 2 ? 1 : h]),
        2,
      )
      if (desktop)
        warnings.push(`A grade de 4 colunas (desktop) fica com ${desktop} espaço(s) vazio(s).`)
      if (mobile)
        warnings.push(`A grade de 2 colunas (celular) fica com ${mobile} espaço(s) vazio(s).`)
    }
  }

  return { errors, warnings }
}

function checkAsset(value, field, errors, required) {
  if (value === undefined && !required) return
  if (!isText(value) || !value.startsWith("assets/")) {
    errors.push(`"${field}" precisa ser um caminho dentro de assets/, como "assets/profile.jpg".`)
  } else if (!existsSync(path.join(ROOT, value))) {
    errors.push(`"${field}": o arquivo ${value} não existe.`)
  }
}

// Simula o grid-auto-flow: dense do CSS e conta as células vazias
function countHoles(sizes, cols) {
  const grid = []
  const free = (r, c) => !grid[r]?.[c]
  for (const [w0, h] of sizes) {
    const w = Math.min(w0, cols)
    let placed = false
    for (let r = 0; !placed; r++) {
      for (let c = 0; c + w <= cols && !placed; c++) {
        let fits = true
        for (let dr = 0; dr < h && fits; dr++) {
          for (let dc = 0; dc < w && fits; dc++) fits = free(r + dr, c + dc)
        }
        if (!fits) continue
        for (let dr = 0; dr < h; dr++) {
          grid[r + dr] ??= []
          for (let dc = 0; dc < w; dc++) grid[r + dr][c + dc] = true
        }
        placed = true
      }
    }
  }
  let holes = 0
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < cols; c++) if (free(r, c)) holes++
  return holes
}

// ---------- cores ----------

function hexToRgb(hex) {
  let h = hex.slice(1)
  if (h.length === 3) h = [...h].map((ch) => ch + ch).join("")
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}

function luminance([r, g, b]) {
  const lin = (v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const WHITE = [255, 255, 255]
const DARK = [17, 17, 17]
const darken = (rgb, amount) => rgb.map((v) => Math.round(v * (1 - amount)))

// Cor de texto legível sobre um fundo
const inkFor = (rgb) => (contrast(rgb, WHITE) >= contrast(rgb, DARK) ? "#fff" : "#111")
// Ícones podem ficar brancos sobre cores médias; só escurece em fundos bem claros
const iconInkFor = (rgb) => (luminance(rgb) > 0.6 ? "#111" : "#fff")

// ---------- HTML ----------

const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
  )

async function listIcons() {
  if (!existsSync(ICONS)) return []
  return (await readdir(ICONS))
    .filter((f) => f.endsWith(".svg"))
    .map((f) => f.slice(0, -4))
    .sort()
}

async function loadIcon(name) {
  const raw = await readFile(path.join(ICONS, `${name}.svg`), "utf8")
  const svg = raw
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s*\n\s*/g, " ")
    .trim()
  if (!svg.startsWith("<svg")) throw new BuildError([`icons/${name}.svg não parece um SVG.`])
  // limpa só a tag <svg> de abertura: width/height de elementos internos (rect etc.) ficam
  return svg.replace(/^<svg\b[^>]*>/, (tag) =>
    tag
      .replace(/\s(xmlns(:\w+)?|width|height|class)="[^"]*"/g, "")
      .replace(/^<svg/, '<svg aria-hidden="true" focusable="false"'),
  )
}

const ARROW =
  '<svg class="tile-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg>'

function brandStyle(brand, accentRgb) {
  if (brand === "mono")
    return ["--brand: var(--mono); --brand-ink: var(--bg); --brand-cta-ink: var(--bg)", ""]
  if (brand === "instagram") return ["", " tile-icon-ig"]
  if (brand === "accent" || brand === undefined) {
    return [`--brand: var(--accent); --brand-cta-ink: ${inkFor(accentRgb)}`, ""]
  }
  const rgb = hexToRgb(brand)
  return [`--brand: ${brand}; --brand-ink: ${iconInkFor(rgb)}; --brand-cta-ink: ${inkFor(rgb)}`, ""]
}

async function renderTile(link, index, ctx) {
  const size = link.size ?? "1x1"
  const external = /^https?:/.test(link.url)
  const classes = ["tile"]
  if (size !== "1x1") classes.push(`t-${size}`)
  if (link.featured) classes.push("tile-featured")

  const [brandVars, iconClass] = link.featured ? ["", ""] : brandStyle(link.brand, ctx.accentRgb)
  const style = [`--i: ${index}`, brandVars].filter(Boolean).join("; ")

  const label = link.ariaLabel ?? link.title
  const ariaLabel = external ? `${label} - ${ctx.strings.newTab}` : label
  const target = external ? ' target="_blank" rel="noopener noreferrer"' : ""

  const corner = link.cta
    ? `<span class="tile-cta${link.featured ? "" : " tile-cta-brand"}">${escapeHtml(link.cta)}</span>`
    : ARROW

  const subtitle = link.subtitle ? `<span class="tile-sub">${escapeHtml(link.subtitle)}</span>` : ""

  return `<a href="${escapeHtml(link.url)}" class="${classes.join(" ")}" style="${style}" aria-label="${escapeHtml(ariaLabel)}"${target}>
            <span class="tile-icon${iconClass}">${await loadIcon(link.icon)}</span>
            <span class="tile-body"><span class="tile-title">${escapeHtml(link.title)}</span>${subtitle}</span>
            ${corner}
          </a>`
}

function fill(template, raw, text) {
  return template
    .replace(/<!--\s*Template da página[\s\S]*?-->\s*/, "")
    .replace(/\{\{\{(\w+)\}\}\}/g, (_, key) => {
      if (!(key in raw))
        throw new BuildError([`template.html usa {{{${key}}}}, que o build não conhece.`])
      return raw[key]
    })
    .replace(/\{\{(\w+)\}\}/g, (_, key) => {
      if (!(key in text))
        throw new BuildError([`template.html usa {{${key}}}, que o build não conhece.`])
      return escapeHtml(text[key])
    })
}

// ---------- build ----------

export async function build({ configPath, checkOnly = false, log = console } = {}) {
  const { config, file, notes } = await loadConfig(configPath)
  notes.forEach((n) => log.warn(`⚠ ${n}`))

  const { errors, warnings } = await validate(config)
  warnings.forEach((w) => log.warn(`⚠ ${w}`))
  if (errors.length) throw new BuildError(errors)
  if (checkOnly) return { file }

  const strings = { ...DEFAULT_STRINGS, ...config.strings }
  const { profile, seo, theme } = config
  const accentRgb = hexToRgb(theme.accent)

  // Netlify informa a URL do site em process.env.URL durante o build
  const siteUrl = (config.siteUrl || process.env.URL || "").replace(/\/+$/, "")
  const shareImagePath = seo.shareImage ?? profile.image
  if (!siteUrl) {
    log.warn(
      `⚠ Sem "siteUrl" (nem a variável URL do Netlify): a imagem de prévia usa caminho relativo, que redes sociais ignoram.`,
    )
  }

  const tiles = []
  for (const [i, link] of config.links.entries())
    tiles.push(await renderTile(link, i, { strings, accentRgb }))

  const featuredMid = darken(accentRgb, 0.38)
  const themeStyle = `--accent-base: ${theme.accent}; --featured-ink: ${inkFor(featuredMid)}`

  const template = await readFile(path.join(SRC, "template.html"), "utf8")
  const html = fill(
    template,
    {
      tiles: tiles.join("\n          "),
      canonical: siteUrl
        ? `<link rel="canonical" href="${escapeHtml(siteUrl)}/" />\n    <meta property="og:url" content="${escapeHtml(siteUrl)}/" />`
        : "",
    },
    {
      lang: config.lang ?? "pt-BR",
      themeStyle,
      snake: config.background?.snake === false ? "off" : "on",
      cursor: config.background?.cursor === false ? "off" : "on",
      title: seo.title,
      description: seo.description,
      keywords: (seo.keywords ?? []).join(", "),
      name: profile.name,
      bio: profile.bio,
      image: profile.image,
      imageAlt: profile.imageAlt ?? `Foto de ${profile.name}`,
      shareImage: siteUrl ? `${siteUrl}/${shareImagePath}` : shareImagePath,
      skipLink: strings.skipLink,
      linksLabel: strings.linksLabel,
    },
  )

  await rm(DIST, { recursive: true, force: true })
  await mkdir(DIST, { recursive: true })
  await Promise.all([
    writeFile(path.join(DIST, "index.html"), html),
    cp(path.join(SRC, "style.css"), path.join(DIST, "style.css")),
    cp(path.join(SRC, "script.js"), path.join(DIST, "script.js")),
    cp(path.join(ROOT, "assets"), path.join(DIST, "assets"), { recursive: true }),
  ])
  return { file }
}

// ---------- CLI ----------

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2)
  const checkOnly = args.includes("--check")
  const configIndex = args.indexOf("--config")
  const configPath = configIndex >= 0 ? args[configIndex + 1] : undefined

  try {
    const { file } = await build({ configPath, checkOnly })
    const name = path.relative(ROOT, file)
    console.log(checkOnly ? `✔ ${name} está válido.` : `✔ dist/ gerado a partir de ${name}.`)
  } catch (err) {
    if (!(err instanceof BuildError)) throw err
    console.error(`✖ A configuração tem ${err.errors.length} problema(s):`)
    err.errors.forEach((e) => console.error(`  • ${e}`))
    process.exit(1)
  }
}
