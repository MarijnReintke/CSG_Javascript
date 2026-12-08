// BFS Pathfinding created by Copilot
// "When drawing the fuse, how would I make the fuse find the fastest path to the grid where the player holds their left mouse button?"

function fuseCellIsAvailable(x, y, ignoredObject, allowBomb = false) {
  if (outOfBounds(x, y)) {
    return false
  }

  const blockingArrays = [Spel.fuses,Spel.fuseAttachments,Spel.bombs,Spel.obstructions,Spel.doors,Spel.buttons,Spel.exits,[Spel.entrance],Spel.switches,Spel.laserCannons]
  for (const objectArray of blockingArrays) {
    for (const object of objectArray) {
      if (object !== ignoredObject && objectOverlapsCell(object,x,y) && !(allowBomb && Spel.bombs.includes(object))) {
        return false
      }
    }
  }

  return true
}

function findFusePath(start, target, ignoredObject) {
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
      if (parents.has(nextKey) || !fuseCellIsAvailable(next.x,next.y,ignoredObject,nextKey === targetKey)) {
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

function updateFusePlacement(fuse, cellX, cellY, leftPressed) {
  if (!leftPressed) {
    Spel.fuseSelected = false
    return fuse
  }

  let pathWasFound = false
  let path = null
  let pathOrigin = null

  if (Spel.fuses.length > 0) {
    const lastFuse = Spel.fuses[Spel.fuses.length-1]
    path = findFusePath(lastFuse,{x:cellX,y:cellY},lastFuse)
    pathOrigin = lastFuse.origin
  } else {
    for (const attachment of Spel.fuseAttachments) {
      const candidatePath = findFusePath(attachment,{x:cellX,y:cellY},attachment)
      if (candidatePath !== null && (path === null || candidatePath.length < path.length)) {
        path = candidatePath
        pathOrigin = attachment
      }
    }
  }

  if (path !== null && path.length > 0) {
    pathWasFound = true
    if (Spel.fuses.length + path.length <= Spel.level.wireLimit && !Spel.bombConnected) {
      for (const cell of path) {
        const nextFuse = new Fuse(cell.x,cell.y)
        if (Spel.fuses.length === 0) {
          nextFuse.origin = pathOrigin
        }
        Spel.fuses.push(nextFuse)
      }
      return null
    }
  }

  if (!pathWasFound && fuse.validPosition() && Spel.fuses.length < Spel.level.wireLimit && !Spel.bombConnected) {
    Spel.fuses.push(fuse)
    return null
  }

  if (!pathWasFound && Spel.fuses.length > 0) {
    if (Spel.fuses[Spel.fuses.length-1].x == cellX && Spel.fuses[Spel.fuses.length-1].y == cellY) {
      Spel.fuseSelected = true
    }
    if (!Spel.fuseSelected || (Spel.fuses.length > 1 && Spel.fuses[Spel.fuses.length-2].x == cellX && Spel.fuses[Spel.fuses.length-2].y == cellY)) {
      for (let a=0;a<Spel.fuses.length-1;a++) {
        const existingFuse = Spel.fuses[a]
        if (existingFuse.x == cellX && existingFuse.y == cellY) {
          Spel.fuses.splice(a+1,Spel.fuses.length-1-a)
        }
      }
    }
    if ((!Spel.fuseSelected && Spel.fuses.length > 0 && Spel.fuses[0].origin.x == cellX && Spel.fuses[0].origin.y == cellY) ||
    (Spel.fuseSelected && Spel.fuses.length == 1 && Spel.fuses[0].origin.x == cellX && Spel.fuses[0].origin.y == cellY)) {
      Spel.fuses.splice(0,Spel.fuses.length)
    }
  }

  return fuse
}