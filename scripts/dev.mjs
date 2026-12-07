// Servidor local: gera dist/, serve em http://localhost:5173 e regera a cada
// mudança em site.config*.json, src/, icons/ ou assets/, recarregando o navegador.
//
//   npm run dev            (porta 5173)
//   PORT=8080 npm run dev

import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { watch } from "node:fs"
import path from "node:path"
import { BuildError, DIST, ROOT, build } from "./build.mjs"

const PORT = Number(process.env.PORT) || 5173
const WATCHED = /^(src|icons|assets)[\\/]|^site\.config.*\.json$/

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
}

const RELOAD_SNIPPET = `<script>new EventSource("/__reload").onmessage = () => location.reload()</script>`
const clients = new Set()

async function rebuild() {
  const started = Date.now()
  try {
    await build()
    console.log(`✔ dist/ gerado em ${Date.now() - started} ms`)
    for (const res of clients) res.write("data: reload\n\n")
  } catch (err) {
    if (!(err instanceof BuildError)) throw err
    console.error(`✖ A configuração tem ${err.errors.length} problema(s):`)
    err.errors.forEach((e) => console.error(`  • ${e}`))
    console.error("  (a página continua mostrando a última versão válida)")
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost")

  if (url.pathname === "/__reload") {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" })
    res.write(": ok\n\n")
    clients.add(res)
    req.on("close", () => clients.delete(res))
    return
  }

  const pathname = decodeURIComponent(
    url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname,
  )
  const file = path.join(DIST, pathname)
  if (!file.startsWith(DIST + path.sep)) {
    res.writeHead(403).end()
    return
  }

  try {
    let body = await readFile(file)
    const type = TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream"
    if (type.startsWith("text/html"))
      body = body.toString().replace("</body>", `${RELOAD_SNIPPET}</body>`)
    res.writeHead(200, { "content-type": type, "cache-control": "no-store" }).end(body)
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Não encontrado")
  }
})

await rebuild()

let timer = null
watch(ROOT, { recursive: true }, (_event, filename) => {
  if (!filename || !WATCHED.test(filename)) return
  clearTimeout(timer)
  timer = setTimeout(rebuild, 100)
})

server.listen(PORT, () => console.log(`\n  Linktwig rodando em http://localhost:${PORT}\n`))
