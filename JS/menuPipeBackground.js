const MenuPipeBackground = (() => {
  const directions = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 }
  ]
  let canvasWidth = 0
  let canvasHeight = 0
  let gridCellSize = 0
  let routes = []

  function randomInteger(max) {
    return Math.floor(Math.random() * max)
  }

  function pointKey(point) {
    return `${point.x},${point.y}`
  }

  function createPath(columns, rows) {
    const edge = randomInteger(4)
    const point = { x: 0, y: 0 }
    let firstDirection
    if (edge === 0) {
      point.y = randomInteger(rows)
      firstDirection = directions[0]
    } else if (edge === 1) {
      point.x = columns - 1
      point.y = randomInteger(rows)
      firstDirection = directions[1]
    } else if (edge === 2) {
      point.x = randomInteger(columns)
      firstDirection = directions[2]
    } else {
      point.x = randomInteger(columns)
      point.y = rows - 1
      firstDirection = directions[3]
    }

    const points = [{ ...point }]
    const visited = new Set([pointKey(point)])
    let previousDirection = null
    const targetLength = 55 + randomInteger(36)

    for (let step = 0; step < targetLength; step++) {
      const options = step === 0 ? [firstDirection] : directions
        .filter(direction =>
          direction.x !== -previousDirection.x ||
          direction.y !== -previousDirection.y)
        .sort(() => Math.random() - 0.5)

      const next = options.find(direction => {
        const candidate = {
          x: point.x + direction.x,
          y: point.y + direction.y
        }
        return candidate.x >= 0 && candidate.x < columns &&
          candidate.y >= 0 && candidate.y < rows &&
          !visited.has(pointKey(candidate))
      })

      if (!next) break

      point.x += next.x
      point.y += next.y
      previousDirection = next
      points.push({ x: point.x, y: point.y })
      visited.add(pointKey(point))
    }

    return points
  }

  function createFuseRoute(points) {
    const fusePath = points.map(point => new Fuse(
      point.x * gridCellSize,
      point.y * gridCellSize
    ))
    const origin = {
      x: fusePath[0].x + (points[0].x - points[1].x) * gridCellSize,
      y: fusePath[0].y + (points[0].y - points[1].y) * gridCellSize
    }
    const previousFuses = Spel.fuses
    const previousAttachments = Spel.fuseAttachments

    for (const fuse of fusePath) {
      fuse.origin = origin
    }

    try {
      Spel.fuses = fusePath
      Spel.fuseAttachments = [origin]
      for (const fuse of fusePath) {
        fuse.findShape()
      }
    } finally {
      Spel.fuses = previousFuses
      Spel.fuseAttachments = previousAttachments
    }

    return { fuses: fusePath, origin }
  }

  function createRoutes() {
    routes = []
    const columns = Math.ceil(canvasWidth / gridCellSize)
    const rows = Math.ceil(canvasHeight / gridCellSize)

    for (let index = 0; index < 12; index++) {
      const points = createPath(columns, rows)
      if (points.length > 1) {
        routes.push(createFuseRoute(points))
      }
    }
  }

  function drawRoutes() {
    const previousAttachments = Spel.fuseAttachments

    push()
    tint(255, 160)
    const previousFuses = Spel.fuses
    try {
      Spel.fuseAttachments = routes.map(route => route.origin)
      for (const route of routes) {
        for (const fuse of route.fuses) {
          fuse.teken()
        }
      }
    } finally {
      Spel.fuseAttachments = previousAttachments
      Spel.fuses = previousFuses
      pop()
    }
  }

  function reset() {
    canvasWidth = width
    canvasHeight = height
    gridCellSize = Spel.gridSize
    createRoutes()
  }

  function draw() {
    if (Spel.MODE !== 0) return

    if (canvasWidth !== width || canvasHeight !== height || gridCellSize !== Spel.gridSize || routes.length === 0) {
      reset()
    }

    drawRoutes()
  }

  p5.prototype.registerMethod('post', draw)

  return { draw }
})()