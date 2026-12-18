// BFS Pathfinding created by Copilot
// "When drawing the wire, how would I make the wire find the fastest path to the grid where the player holds their left mouse button?"

function wireCellIsAvailable(x, y, ignoredObject, allowBomb = false) {
  if (outOfBounds(x, y)) {
    return false
  }

  const blockingArrays = [Spel.wires,Spel.wireStarts,Spel.bombs,Spel.obstructions,Spel.doors,Spel.buttons,Spel.exits,[Spel.entrance],Spel.switches,Spel.laserCannons]
  for (const objectArray of blockingArrays) {
    for (const object of objectArray) {
      if (object !== ignoredObject && objectOverlapsCell(object,x,y) && !(allowBomb && Spel.bombs.includes(object))) {
        return false
      }
    }
  }

  return true
}

function findWirePath(start, target, ignoredObject) {
  const startKey = `${start.x},${start.y}`
  const targetKey = `${target.x},${target.y}`
  if (startKey === targetKey) {
    return []
  }

  const queue = [start]
  const parents = new Map([[startKey,null]])
  const positions = new Map([[startKey,start]])
  const directions = [[Spel.gridSize,0],[-Spel.gridSize,0],[0,Spel.gridSize],[0,-Spel.gridSize]]

  for (let queueIndex = 0; queueIndex < queue.length; queueIndex++) {
    const current = queue[queueIndex]
    const currentKey = `${current.x},${current.y}`

    for (const [stepX,stepY] of directions) {
      const next = {x:current.x+stepX,y:current.y+stepY}
      const nextKey = `${next.x},${next.y}`
      if (parents.has(nextKey) || !wireCellIsAvailable(next.x,next.y,ignoredObject,nextKey === targetKey)) {
        continue
      }

      parents.set(nextKey,currentKey)
      positions.set(nextKey,next)
      if (nextKey === targetKey) {
        const path = []
        let pathKey = targetKey
        while (pathKey !== startKey) {
          path.unshift(positions.get(pathKey))
          pathKey = parents.get(pathKey)
        }
        return path
      }
      queue.push(next)
    }
  }

  return null
}

function updateWirePlacement(wire, cellX, cellY, leftPressed) {
  if (!leftPressed) {
    Spel.wireSelected = false
    return wire
  }

  let pathWasFound = false
  let path = null
  let pathOrigin = null

  if (Spel.wires.length > 0) {
    const lastWire = Spel.wires[Spel.wires.length-1]
    path = findWirePath(lastWire,{x:cellX,y:cellY},lastWire)
    pathOrigin = lastWire.origin
  } else {
    for (const wireStart of Spel.wireStarts) {
      const candidatePath = findWirePath(wireStart,{x:cellX,y:cellY},wireStart)
      if (candidatePath !== null && (path === null || candidatePath.length < path.length)) {
        path = candidatePath
        pathOrigin = wireStart
      }
    }
  }

  if (path !== null && path.length > 0) {
    pathWasFound = true
    if (Spel.wires.length + path.length <= Spel.level.wireLimit && !Spel.bombConnected) {
      for (const cell of path) {
        const nextWire = new Wire(cell.x,cell.y)
        if (Spel.wires.length === 0) {
          nextWire.origin = pathOrigin
        }
        Spel.wires.push(nextWire)
      }
      return null
    }
  }

  if (!pathWasFound && wire.validPosition() && Spel.wires.length < Spel.level.wireLimit && !Spel.bombConnected) {
    Spel.wires.push(wire)
    return null
  }

  if (!pathWasFound && Spel.wires.length > 0) {
    if (Spel.wires[Spel.wires.length-1].x == cellX && Spel.wires[Spel.wires.length-1].y == cellY) {
      Spel.wireSelected = true
    }
    if (!Spel.wireSelected || (Spel.wires.length > 1 && Spel.wires[Spel.wires.length-2].x == cellX && Spel.wires[Spel.wires.length-2].y == cellY)) {
      for (let a=0;a<Spel.wires.length-1;a++) {
        const existingWire = Spel.wires[a]
        if (existingWire.x == cellX && existingWire.y == cellY) {
          Spel.wires.splice(a+1,Spel.wires.length-1-a)
        }
      }
    }
    if ((!Spel.wireSelected && Spel.wires.length > 0 && Spel.wires[0].origin.x == cellX && Spel.wires[0].origin.y == cellY) ||
    (Spel.wireSelected && Spel.wires.length == 1 && Spel.wires[0].origin.x == cellX && Spel.wires[0].origin.y == cellY)) {
      Spel.wires.splice(0,Spel.wires.length)
    }
  }

  return wire
}