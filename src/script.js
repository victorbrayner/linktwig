// Fundo interativo: grade de pontos que acende perto do cursor
// e uma cobrinha que anda sozinha pela grade, caçando comida.
// Clicar no fundo coloca comida onde você clicou.
// A cobrinha e o efeito do cursor podem ser desligados em site.config.json.
;(() => {
  const canvas = document.getElementById("bg")
  if (!canvas || !canvas.getContext) return
  const ctx = canvas.getContext("2d")

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)")
  const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)")

  // Ligados/desligados por "background" no site.config.json (atributos data-* no <html>)
  const settings = document.documentElement.dataset
  const SNAKE_ENABLED = settings.snake !== "off"
  const CURSOR_ENABLED = settings.cursor !== "off"

  const GAP = 24 // distância entre pontos da grade (px)
  const SPOT_RADIUS = 170 // raio do efeito do cursor (px)
  const STEP_MS = 95 // tempo de cada passo da cobrinha
  const START_LENGTH = 6
  const MAX_LENGTH = 32
  const GROW_PER_FOOD = 3

  let width = 0
  let height = 0
  let dpr = 1
  let cols = 0
  let rows = 0
  let offsetX = 0
  let offsetY = 0
  let gridLayer = null
  let palette = null // preenchida por readPalette() a partir do CSS

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, target: 0, seen: false }
  const tiles = Array.from(document.querySelectorAll(".tile"))
  let tilesDirty = false
  let snake = null
  let effects = []
  let raf = 0
  let lastTime = 0
  let needsResize = true

  // ---------- utilitários ----------

  const wrap = (n, m) => ((n % m) + m) % m
  const cellX = (c) => offsetX + c * GAP
  const cellY = (r) => offsetY + r * GAP
  const sameCell = (a, b) => a.c === b.c && a.r === b.r
  const inBounds = (p) => p.c >= 0 && p.c < cols && p.r >= 0 && p.r < rows

  // distância "em toro", já que a cobrinha atravessa as bordas
  const torusDist = (a, b) => {
    const dc = Math.abs(a.c - b.c)
    const dr = Math.abs(a.r - b.r)
    return Math.min(dc, cols - dc) + Math.min(dr, rows - dr)
  }

  // Converte qualquer cor CSS (hex, color-mix(), oklab()...) em "r, g, b",
  // pintando um pixel num canvas e lendo o resultado
  const colorProbe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  function toRgb(cssColor) {
    colorProbe.clearRect(0, 0, 1, 1)
    colorProbe.fillStyle = "#000"
    colorProbe.fillStyle = cssColor
    colorProbe.fillRect(0, 0, 1, 1)
    const [r, g, b] = colorProbe.getImageData(0, 0, 1, 1).data
    return `${r}, ${g}, ${b}`
  }

  // As cores vêm todas do CSS (style.css), que é a única fonte do tema
  function readPalette() {
    const probe = document.createElement("span")
    probe.style.display = "none"
    document.body.appendChild(probe)
    const resolve = (name) => {
      probe.style.color = `var(${name})`
      return toRgb(getComputedStyle(probe).color)
    }
    palette = {
      dot: resolve("--dot"),
      dotAlpha: parseFloat(getComputedStyle(probe).getPropertyValue("--dot-alpha")) || 0.1,
      accent: resolve("--accent"),
      bg: `rgb(${resolve("--bg")})`,
    }
    probe.remove()
  }

  // ---------- grade ----------

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    cols = Math.floor(width / GAP) + 1
    rows = Math.floor(height / GAP) + 1
    offsetX = (width - (cols - 1) * GAP) / 2
    offsetY = (height - (rows - 1) * GAP) / 2

    buildGrid()

    if (snake) {
      if (!snake.body.every(inBounds)) snake = createSnake()
      else if (!inBounds(snake.food)) snake.food = randomFreeCell(snake.body)
    }
  }

  // Os pontos estáticos são desenhados uma vez numa camada própria
  function buildGrid() {
    gridLayer = document.createElement("canvas")
    gridLayer.width = canvas.width
    gridLayer.height = canvas.height
    const g = gridLayer.getContext("2d")
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.fillStyle = `rgba(${palette.dot}, ${palette.dotAlpha})`
    g.beginPath()
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = cellX(c)
        const y = cellY(r)
        g.moveTo(x + 1, y)
        g.arc(x, y, 1, 0, Math.PI * 2)
      }
    }
    g.fill()
  }

  // ---------- cobrinha ----------

  function randomFreeCell(body) {
    for (let i = 0; i < 50; i++) {
      const cell = {
        c: Math.floor(Math.random() * cols),
        r: Math.floor(Math.random() * rows),
      }
      if (!body.some((p) => sameCell(p, cell))) return cell
    }
    return { c: 0, r: 0 }
  }

  function createSnake() {
    const head = {
      c: Math.floor(Math.random() * cols),
      r: Math.floor(Math.random() * rows),
    }
    const body = []
    for (let i = 0; i < START_LENGTH; i++) body.push({ c: wrap(head.c - i, cols), r: head.r })
    return {
      body,
      prev: body.map((p) => ({ ...p })),
      dir: { x: 1, y: 0 },
      food: randomFreeCell(body),
      grow: 0,
      acc: 0,
    }
  }

  function stepSnake(s) {
    const head = s.body[0]
    const d = s.dir
    // seguir reto, virar à esquerda ou à direita (nunca dar ré)
    const options = [d, { x: d.y, y: -d.x }, { x: -d.y, y: d.x }]
    const tailMoves = s.grow === 0
    const lastIndex = s.body.length - 1
    const blocked = (cell) =>
      s.body.some((p, i) => !(tailMoves && i === lastIndex) && sameCell(p, cell))

    let best = null
    let bestScore = Infinity
    for (const dir of options) {
      const next = { c: wrap(head.c + dir.x, cols), r: wrap(head.r + dir.y, rows) }
      if (blocked(next)) continue
      // um pouco de aleatoriedade deixa o movimento mais orgânico
      let score = torusDist(next, s.food) + Math.random() * 1.5
      if (dir === d) score -= 0.3
      if (score < bestScore) {
        bestScore = score
        best = { dir, next }
      }
    }

    if (!best) {
      // encurralada: renasce em outro lugar
      Object.assign(s, createSnake())
      return
    }

    s.prev = s.body.map((p) => ({ ...p }))
    s.dir = best.dir
    s.body.unshift(best.next)

    if (sameCell(best.next, s.food)) {
      if (s.body.length + s.grow < MAX_LENGTH) s.grow += GROW_PER_FOOD
      effects.push({ x: cellX(s.food.c), y: cellY(s.food.r), t: 0 })
      s.food = randomFreeCell(s.body)
    }

    if (s.grow > 0) s.grow--
    else s.body.pop()
  }

  function snakePoints(s) {
    const t = Math.min(s.acc / STEP_MS, 1)
    const last = s.prev.length - 1
    return s.body.map((p, i) => {
      const from = s.prev[Math.min(i, last)]
      const x0 = cellX(from.c)
      const y0 = cellY(from.r)
      const x1 = cellX(p.c)
      const y1 = cellY(p.r)
      // ao atravessar a borda, pula direto em vez de cruzar a tela
      if (Math.abs(x1 - x0) > GAP * 1.5 || Math.abs(y1 - y0) > GAP * 1.5) return { x: x1, y: y1 }
      return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t }
    })
  }

  function drawSnake(s, time) {
    const pts = snakePoints(s)
    const n = pts.length
    const near = (a, b) => Math.abs(a.x - b.x) <= GAP * 1.5 && Math.abs(a.y - b.y) <= GAP * 1.5

    ctx.lineCap = "round"
    ctx.lineJoin = "round"

    // brilho por baixo
    ctx.strokeStyle = `rgba(${palette.accent}, 0.12)`
    ctx.lineWidth = 18
    ctx.beginPath()
    ctx.moveTo(pts[0].x, pts[0].y)
    for (let i = 1; i < n; i++) {
      if (near(pts[i - 1], pts[i])) ctx.lineTo(pts[i].x, pts[i].y)
      else ctx.moveTo(pts[i].x, pts[i].y)
    }
    ctx.stroke()

    // corpo afinando e sumindo até a cauda
    for (let i = n - 1; i > 0; i--) {
      const a = pts[i - 1]
      const b = pts[i]
      if (!near(a, b)) continue
      const k = i / n
      ctx.strokeStyle = `rgba(${palette.accent}, ${1 - k * 0.8})`
      ctx.lineWidth = 8 - k * 5
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }

    // cabeça com olhinhos
    const head = pts[0]
    ctx.fillStyle = `rgb(${palette.accent})`
    ctx.beginPath()
    ctx.arc(head.x, head.y, 6, 0, Math.PI * 2)
    ctx.fill()

    const { x: dx, y: dy } = s.dir
    ctx.fillStyle = palette.bg
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.arc(
        head.x + dx * 2 + -dy * side * 2.6,
        head.y + dy * 2 + dx * side * 2.6,
        1.3,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }

    // comida pulsando
    const fx = cellX(s.food.c)
    const fy = cellY(s.food.r)
    const pulse = (Math.sin(time / 260) + 1) / 2
    ctx.fillStyle = `rgba(${palette.accent}, ${0.15 + pulse * 0.15})`
    ctx.beginPath()
    ctx.arc(fx, fy, 7 + pulse * 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = `rgb(${palette.accent})`
    ctx.beginPath()
    ctx.arc(fx, fy, 3.5, 0, Math.PI * 2)
    ctx.fill()
  }

  function drawEffects(dt) {
    effects = effects.filter((e) => (e.t += dt) < 600)
    for (const e of effects) {
      const k = e.t / 600
      ctx.strokeStyle = `rgba(${palette.accent}, ${(1 - k) * 0.6})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(e.x, e.y, 6 + k * 34, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  // ---------- efeito do cursor ----------

  function drawSpotlight() {
    const s = pointer.strength
    if (s < 0.01) return
    const { x, y } = pointer
    const R = SPOT_RADIUS

    const glow = ctx.createRadialGradient(x, y, 0, x, y, R)
    glow.addColorStop(0, `rgba(${palette.accent}, ${0.1 * s})`)
    glow.addColorStop(1, `rgba(${palette.accent}, 0)`)
    ctx.fillStyle = glow
    ctx.fillRect(x - R, y - R, R * 2, R * 2)

    const c0 = Math.max(0, Math.floor((x - R - offsetX) / GAP))
    const c1 = Math.min(cols - 1, Math.ceil((x + R - offsetX) / GAP))
    const r0 = Math.max(0, Math.floor((y - R - offsetY) / GAP))
    const r1 = Math.min(rows - 1, Math.ceil((y + R - offsetY) / GAP))

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const px = cellX(c)
        const py = cellY(r)
        const d = Math.hypot(px - x, py - y)
        if (d >= R) continue
        const k = 1 - d / R
        const e = k * k * (3 - 2 * k) // smoothstep
        ctx.fillStyle = `rgba(${palette.accent}, ${Math.min(1, palette.dotAlpha + 0.85 * e * s)})`
        ctx.beginPath()
        ctx.arc(px, py, 1 + 1.6 * e * s, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  // brilho dentro dos cards: lê todas as posições antes de escrever
  function updateTiles() {
    if (!tilesDirty) return
    tilesDirty = false
    const rects = tiles.map((t) => t.getBoundingClientRect())
    tiles.forEach((tile, i) => {
      tile.style.setProperty("--mx", `${pointer.tx - rects[i].left}px`)
      tile.style.setProperty("--my", `${pointer.ty - rects[i].top}px`)
    })
  }

  // ---------- loop ----------

  function requestFrame() {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  function frame(time) {
    raf = 0
    const dt = lastTime ? Math.min(time - lastTime, 100) : 16
    lastTime = time

    if (needsResize) {
      needsResize = false
      resize()
    }

    const instant = reduceMotionQuery.matches
    const f = instant ? 1 : 1 - Math.exp(-dt / 70)
    const fs = instant ? 1 : 1 - Math.exp(-dt / 180)
    pointer.x += (pointer.tx - pointer.x) * f
    pointer.y += (pointer.ty - pointer.y) * f
    pointer.strength += (pointer.target - pointer.strength) * fs

    if (snake) {
      snake.acc += dt
      while (snake.acc >= STEP_MS) {
        snake.acc -= STEP_MS
        stepSnake(snake)
      }
    }

    updateTiles()

    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(gridLayer, 0, 0, width, height)
    drawSpotlight()
    if (snake) drawSnake(snake, time)
    drawEffects(dt)

    const settling =
      Math.abs(pointer.strength - pointer.target) > 0.01 ||
      Math.abs(pointer.tx - pointer.x) > 0.5 ||
      Math.abs(pointer.ty - pointer.y) > 0.5

    if (snake || settling || effects.length) requestFrame()
    else lastTime = 0
  }

  // ---------- eventos ----------

  function applyMotionPreference() {
    snake = !SNAKE_ENABLED || reduceMotionQuery.matches ? null : snake || createSnake()
    effects = []
    requestFrame()
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (!CURSOR_ENABLED || e.pointerType !== "mouse" || !finePointerQuery.matches) return
      pointer.tx = e.clientX
      pointer.ty = e.clientY
      if (!pointer.seen) {
        pointer.seen = true
        pointer.x = pointer.tx
        pointer.y = pointer.ty
      }
      pointer.target = 1
      tilesDirty = true
      requestFrame()
    },
    { passive: true },
  )

  const hidePointer = () => {
    pointer.target = 0
    requestFrame()
  }
  document.documentElement.addEventListener("mouseleave", hidePointer)
  window.addEventListener("blur", hidePointer)

  // clique no fundo: coloca comida ali
  document.addEventListener("pointerdown", (e) => {
    if (!snake || e.button !== 0 || e.target.closest("a, button")) return
    const cell = {
      c: Math.min(cols - 1, Math.max(0, Math.round((e.clientX - offsetX) / GAP))),
      r: Math.min(rows - 1, Math.max(0, Math.round((e.clientY - offsetY) / GAP))),
    }
    if (snake.body.some((p) => sameCell(p, cell))) return
    snake.food = cell
    effects.push({ x: cellX(cell.c), y: cellY(cell.r), t: 0 })
    requestFrame()
  })

  window.addEventListener("resize", () => {
    needsResize = true
    requestFrame()
  })

  document.addEventListener("visibilitychange", () => {
    lastTime = 0
    if (!document.hidden) requestFrame()
  })

  colorSchemeQuery.addEventListener("change", () => {
    readPalette()
    buildGrid()
    requestFrame()
  })

  reduceMotionQuery.addEventListener("change", applyMotionPreference)

  // ---------- início ----------

  readPalette()
  resize()
  needsResize = false
  applyMotionPreference()
})()
