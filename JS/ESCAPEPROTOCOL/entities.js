class Block {
  constructor(x,y) {
    this.x = x
    this.y = y
    this.width = Spel.gridSize
    this.height = Spel.gridSize
    this.hidden = false
    this.canCollide = true
  }
}

class Tile extends Block {
  constructor(x,y) {
    super(x, y)
    this.layer = 0
    this.hidden = false
    this.spriteIndex = 0
  }

  update() {
    this.x = snapToGrid(this.x)
    this.y = snapToGrid(this.y)

    if (this.hidden) {
      return
    }

    if (this.x/Spel.gridSize % 2 == 0) {
      if (this.y/Spel.gridSize % 2 == 0) {
        this.spriteIndex = 1
      }
      else {
        this.spriteIndex = 0
      }
    } else {
      if (this.y/Spel.gridSize % 2 == 0) {
        this.spriteIndex = 0
      }
      else {
        this.spriteIndex = 1
      }
    }

    if (Spel.MODE == 1) {
      const isDoorwayTile = objectOverlapsCell(Spel.entrance, this.x, this.y) ||
        Spel.exits.some(exit => objectOverlapsCell(exit, this.x, this.y))

      if (isDoorwayTile) {
        for (let index = Spel.tileHighlights.length - 1; index >= 0; index--) {
          if (Spel.tileHighlights[index].parent === this) {
            Spel.tileHighlights.splice(index, 1)
          }
        }
        return
      }

      for (let tileHighlight of Spel.tileHighlights) {
        if (this.x == tileHighlight.x && this.y == tileHighlight.y) {
          tileHighlight.parent = this
        }
      }
      if (!Spel.tileHighlights.some(tileHighlight => tileHighlight.parent == this)) {
        let tileHighlight = new TileHighlight(this)
        Spel.tileHighlights.push(tileHighlight)
      }
    }
  }

  teken() {
    if (this.hidden) {
      return
    }

    image(Spel.tileSprites[this.spriteIndex],this.x,this.y,Spel.gridSize,Spel.gridSize)

    if (Spel.MODE == 1) {
      for (let tileHighlight of Spel.tileHighlights) {
        if (tileHighlight.parent == this) {
          tileHighlight.teken()
          return
        }
      }
    }
  }

  getArray() {
    return Spel.tiles
  }

}

class Obstruction extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.spriteIndex = 0
  }

  update() {
    this.x = snapToGrid(this.x)
    this.y = snapToGrid(this.y)
  }

  teken() {
    if (this.hidden) {
      return
    }

    const gridSize = Spel.gridSize
    const neighboringCells = [
      [this.x - gridSize, this.y],
      [this.x + gridSize, this.y],
      [this.x, this.y - gridSize],
      [this.x, this.y + gridSize],
      [this.x - gridSize, this.y - gridSize],
      [this.x + gridSize, this.y - gridSize],
      [this.x - gridSize, this.y + gridSize],
      [this.x + gridSize, this.y + gridSize]
    ]
    const isSurrounded = neighboringCells.every(([x, y]) =>
      Spel.obstructions.some(obstruction =>
        obstruction !== this &&
        !obstruction.hidden &&
        obstruction.x === x &&
        obstruction.y === y
      )
    )

    if (isSurrounded) {
      push()
      noStroke()
      fill(28, 23, 30)
      rect(this.x, this.y, gridSize, gridSize)
      pop()
      return
    }

    image(Spel.obstructionSprites[this.spriteIndex],this.x,this.y,Spel.gridSize,Spel.gridSize)
    
  }

  getArray() {
    return Spel.obstructions
  }

}

class Wire extends Block {
  constructor(x,y) {
    super(x,y)

    this.layer = 1
    this.electrified = false
    this.origin;
    this.canCollide = false
    this.shape
    if (Spel.wires.length > 0) {
      this.origin = Spel.wires[0].origin
    }
  }

  validPosition() {
    if (!hasFloorUnder(this)) {
      return false
    }

    const collidableObjects = [Spel.wires,Spel.wireStarts,Spel.obstructions,Spel.doors,Spel.buttons,Spel.exits,[Spel.entrance],Spel.switches,Spel.laserCannons]

    for (let array of collidableObjects) {
      for (let obj of array) {
        if (objectOverlapsCell(obj,this.x,this.y)) {
          return false
        }
      }
    }

    if (Spel.wireStarts.length == 0) {
      return false
    }

    if (Spel.wires.length == 0) {
      for (var a=0;a < Spel.wireStarts.length;a++) {
        if ((abs(this.x-Spel.wireStarts[a].x) + abs(this.y-Spel.wireStarts[a].y)) == Spel.gridSize) {
          this.origin = Spel.wireStarts[a]
          return true
        }
      }
    }
    else {
      if ((abs(this.x-Spel.wires[Spel.wires.length-1].x) + abs(this.y-Spel.wires[Spel.wires.length-1].y)) == Spel.gridSize) {
        return true
      }
    }

    return false
  }

  getArray() {
    return Spel.wires
  }

  teken() {
    if (Spel.wireStarts.includes(this.origin)) {
      image(Spel.wireSprites[this.shape],this.x,this.y,Spel.gridSize,Spel.gridSize)
      const elec = Spel.elecs.find(elec => elec.parent == this)
      if (elec) {
        elec.teken()
      }
    }
  }

  update() {
    if (!Spel.wireStarts.includes(this.origin)) {
      Spel.wires.splice(0, Spel.wires.length)
      return
    }

    this.x = snapToGrid(this.x)
    this.y = snapToGrid(this.y)
    this.updateElectricity()
  }

  updateElectricity() {
    this.findShape()

    if (this.electrified) {
      if (!Spel.elecs.some(elec => elec.parent == this)) {
        let elec = new Electricity(this,this.shape)
        Spel.elecs.push(elec)
      }
    }
  }

  findShape() {
    const wireIndex = Spel.wires.indexOf(this)

    let previousWire = null
    let nextWire = null

    if (wireIndex === 0) {
      previousWire = this.origin
    } else {
      previousWire = Spel.wires[wireIndex - 1]
    }

    if (wireIndex + 1 < Spel.wires.length) {
      nextWire = Spel.wires[wireIndex + 1]
    }

    let prevDx = 0
    let prevDy = 0
    if (previousWire) {
      prevDx = previousWire.x - this.x
      prevDy = previousWire.y - this.y
    }

    let nextDx = 0
    let nextDy = 0
    if (nextWire) {
      nextDx = nextWire.x - this.x
      nextDy = nextWire.y - this.y
    }

    let shape

    if (previousWire && nextWire) {
      if (prevDx == -Spel.gridSize && nextDx == Spel.gridSize ||
          prevDx == Spel.gridSize && nextDx == -Spel.gridSize) {
        shape = "horizontal"
      } else if (
          prevDy == -Spel.gridSize && nextDy == Spel.gridSize ||
          prevDy == Spel.gridSize && nextDy == -Spel.gridSize
      ) {
        shape = "vertical"
      } else if (
          (prevDx == -Spel.gridSize && nextDy == -Spel.gridSize) ||
          (prevDy == -Spel.gridSize && nextDx == -Spel.gridSize)) {
        shape = "bottom-right"
      } else if (
          (prevDx == Spel.gridSize && nextDy == -Spel.gridSize) ||
          (prevDy == -Spel.gridSize && nextDx == Spel.gridSize)) {
        shape = "bottom-left"
      } else if (
          (prevDx == -Spel.gridSize && nextDy == Spel.gridSize) ||
          (prevDy == Spel.gridSize && nextDx == -Spel.gridSize)) {
        shape = "top-right"
      } else if (
          (prevDx == Spel.gridSize && nextDy == Spel.gridSize) ||
          (prevDy == Spel.gridSize && nextDx == Spel.gridSize)) {
        shape = "top-left"
      }
    } else if (previousWire) {
      if (prevDx == Spel.gridSize) {
        shape = "left-end"
      } else if (prevDx == -Spel.gridSize) {
        shape = "right-end"
      } else if (prevDy == Spel.gridSize) {
        shape = "top-end"
      } else if (prevDy == -Spel.gridSize) {
        shape = "bottom-end"
      }
    }

    if (this.electrified) {
      shape = shape + "-charged"
    }

    this.shape = shape
  }

}

class WireStart extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.canCollide = false
    this.electrified = false
    this.orientation = Spel.buildOrientation
    this.shape
  }

  update() {
    this.x = snapToGrid(this.x)
    this.y = snapToGrid(this.y)

    if (Spel.MODE !== 2) {
      this.electrified = false
    } else {
      this.electrified = true
    }

    this.findShape()
    if (this.electrified && !Spel.elecs.some(elec => elec.parent == this)) {
      let elec = new Electricity(this,this.shape)
      Spel.elecs.push(elec)
    }
  }

  hasWallBehind() {
    let wallX = this.x
    let wallY = this.y

    if (this.orientation == 'top') {
      wallY += Spel.gridSize
    } else if (this.orientation == 'right') {
      wallX -= Spel.gridSize
    } else if (this.orientation == 'bottom') {
      wallY -= Spel.gridSize
    } else if (this.orientation == 'left') {
      wallX += Spel.gridSize
    } else {
      return false
    }

    return Spel.obstructions.some(wall => objectOverlapsCell(wall,wallX,wallY))
  }

  teken() {
    this.findShape()
    image(Spel.wireSprites[this.shape],this.x,this.y,Spel.gridSize,Spel.gridSize)
    if (this.electrified) {
      const elec = Spel.elecs.find(elec => elec.parent == this)
      if (elec) {
        elec.teken()
      }
    }
  }

  findShape() {
    let previousWire = true
    let nextWire = null

    let prevDx = 0
    let prevDy = 0

    if (this.orientation == 'right') {
      prevDx = -Spel.gridSize
    } else if (this.orientation == 'left') {
      prevDx = Spel.gridSize
    } else if (this.orientation == 'bottom') {
      prevDy = -Spel.gridSize
    } else if (this.orientation == 'top') {
      prevDy = Spel.gridSize
    }

    if (Spel.wires.length > 0 && Spel.wireStarts.indexOf(this) == 0) {
      nextWire = Spel.wires[0]
    }

    let nextDx = 0
    let nextDy = 0
    if (nextWire) {
      nextDx = nextWire.x - this.x
      nextDy = nextWire.y - this.y
    }

    let shape

    if (previousWire && nextWire) {
      if (prevDx == -Spel.gridSize && nextDx == Spel.gridSize ||
          prevDx == Spel.gridSize && nextDx == -Spel.gridSize) {
        shape = "horizontal"
      } else if (
          prevDy == -Spel.gridSize && nextDy == Spel.gridSize ||
          prevDy == Spel.gridSize && nextDy == -Spel.gridSize
      ) {
        shape = "vertical"
      } else if (
          (prevDx == -Spel.gridSize && nextDy == -Spel.gridSize) ||
          (prevDy == -Spel.gridSize && nextDx == -Spel.gridSize)
      ) {
        shape = "bottom-right"
      } else if (
          (prevDx == Spel.gridSize && nextDy == -Spel.gridSize) ||
          (prevDy == -Spel.gridSize && nextDx == Spel.gridSize)
      ) {
        shape = "bottom-left"
      } else if (
          (prevDx == -Spel.gridSize && nextDy == Spel.gridSize) ||
          (prevDy == Spel.gridSize && nextDx == -Spel.gridSize)
      ) {
        shape = "top-right"
      } else if (
          (prevDx == Spel.gridSize && nextDy == Spel.gridSize) ||
          (prevDy == Spel.gridSize && nextDx == Spel.gridSize)
      ) {
        shape = "top-left"
      }
    } else if (previousWire) {
      if (prevDx == Spel.gridSize) {
        shape = "left-end"
      } else if (prevDx == -Spel.gridSize) {
        shape = "right-end"
      } else if (prevDy == Spel.gridSize) {
        shape = "top-end"
      } else if (prevDy == -Spel.gridSize) {
        shape = "bottom-end"
      }
    }

    if (this.electrified) {
      shape = shape + "-charged"
    }

    this.shape = shape
  }

  getArray() {
    return Spel.wireStarts
  }

}

class Bomb extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.spriteIndex = 0
  }

  update() {
    this.x = snapToGrid(this.x)
    this.y = snapToGrid(this.y)
  }

  teken() {
    if (this.hidden) {
      return
    }

    image(Spel.dynamiteSprites[this.spriteIndex],this.x,this.y,Spel.gridSize,Spel.gridSize)
  }

  getArray() {
    return Spel.bombs
  }
}

class Button extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.spriteIndex
    this.canCollide = false
    this.pressed = false
  }

  update() {
    if (this.pressed) {
      this.spriteIndex = 1
    } else {
      this.spriteIndex = 0
    }
  }

  teken() {
    image(Spel.buttonSprites[this.spriteIndex],this.x,this.y,this.width,this.width)
  }

  getArray() {
    return Spel.buttons
  }
}

class Door extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.width
    this.height
    this.normallyActive = Spel.buildNormallyActive
    this.open = this.normallyActive
    this.canCollide = !this.open
    this.orientation = Spel.buildOrientation
    this.rotation
    this.tick = 0
    this.spriteIndex = 0
    this.previousState = this.open
    this.id = Spel.buildId
  }

  update() {
    this.updateState()

    if (this.orientation == 'left' || this.orientation == 'right') {
      this.width = Spel.gridSize
      this.height = Spel.gridSize*3
    } else {
      this.width = Spel.gridSize*3
      this.height = Spel.gridSize
    }

    if (this.orientation == 'left') {
      this.rotation = 180
    } else if (this.orientation == 'right') {
      this.rotation = 0
    } else if (this.orientation == 'bottom') {
      this.rotation = 90
    } else if (this.orientation == 'top') {
      this.rotation = -90
    }

    if ((this.tick % 3 == 0 && this.tick > 0) || this.previousState !== this.open) {
      this.tick = 0
      if (this.spriteIndex == Spel.doorSprites.length-1) {
        this.spriteIndex = 0
      } else {
        this.spriteIndex++
      }
    }

    if (this.open) {
      if (this.spriteIndex !== 4) {
        this.tick++
      } else {
        this.tick = 0
      }
    } else {
      if (this.spriteIndex !== 0) {
        this.tick++
      } else {
        this.tick = 0
      }
    }

    this.previousState = this.open
  }

  updateState() {
    if (Spel.gameState.activeIds.includes(this.id)) {
      this.open = !this.normallyActive
    } else {
      this.open = this.normallyActive
    }
    if (this.open) {
      this.canCollide = false
    } else {
      this.canCollide = true
    }
  }

  initializeState() {
    this.updateState()
    this.previousState = this.open
    this.spriteIndex = this.open ? 4 : 0
  }

  teken() {
    push()
      imageMode(CENTER)
      translate(this.x + this.width/2,this.y + this.height/2)
      rotate(this.rotation)
      image(Spel.doorSprites[this.spriteIndex],0,0,Spel.gridSize,Spel.gridSize*3)
    pop()
  }

  getArray() {
    return Spel.doors
  }

}

class Exit extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.width = Spel.gridSize
    this.height = Spel.gridSize*3
    this.open = false
    this.rotation = 180
    this.tick = 0
    this.spriteIndex = 0
    this.previousState = this.open
  }

  update() {
    let allButtonsPressed = Spel.buttons.every(obj => obj.pressed == true)
    if (!Spel.LEVELCOMPLETE) {
      if (allButtonsPressed) {
        this.open = true
      }
      else {
        this.open = false
      }
    }

    if ((this.tick % 3 == 0 && this.tick > 0) || this.previousState !== this.open) {
      this.tick = 0
      if (this.spriteIndex == Spel.exitSprites.length-1) {
        this.spriteIndex = 0
      } else {
        this.spriteIndex++
      }
    }

    if (this.open) {
      this.canCollide = false
      if (this.spriteIndex !== 4) {
        this.tick++
      } else {
        this.tick = 0
      }
    } else {
      if (this.spriteIndex !== 0) {
        this.tick++
      } else {
        this.tick = 0
      }
      this.canCollide = true
    }

    this.previousState = this.open
  }

  teken() {
    push()
      imageMode(CENTER)
      translate(this.x + this.width/2,this.y + this.height/2)
      rotate(this.rotation)
      image(Spel.exitSprites[this.spriteIndex],0,0,Spel.gridSize,Spel.gridSize*3)
    pop()

  }

  getArray() {
    return Spel.exits
  }

}

class Switch extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.id = Spel.buildId
  }

  teken() {
    push()
    translate(this.x + Spel.gridSize/2,this.y + Spel.gridSize/2)
    imageMode(CENTER)
    let shape = null
    if (Spel.gameState.activeIds.includes(this.id)) {
      shape = '1'
    } else {
      shape = '0'
    }
    if (!Spel.plr.hidden && Spel.plr.isFacing(this) && !Spel.LEVELCOMPLETE && !Spel.GAMEOVER) {
      shape += '-highlighted'
    }
    image(Spel.switchSprites[shape],0,0,Spel.gridSize*1.1,Spel.gridSize*1.1)
    pop()
  }

  getArray() {
    return Spel.switches
  }
}

class Sensor extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.id = Spel.buildId
    this.canCollide = false
    this.activated = false
  }

  teken() {
    let shape = this.id
    for (let obj of [...Spel.elecOrbs,...Spel.elecs]) {
      if (objectOverlapsCell(obj,this.x,this.y)) {
        this.activated = true
        break
      } else {
        this.activated = false
      }
    }
    push()
      if (this.activated) {
        shape = shape + "-charged"
      }
      image(Spel.sensorSprites[shape],this.x,this.y,Spel.gridSize,Spel.gridSize)
    pop()
  }

  getArray() {
    return Spel.sensors
  }
}

class Laser {
  constructor(x,y,parent,orientation) {
    this.x = x
    this.y = y
    this.layer = 1
    this.totalFrames = 5
    this.orientation = orientation
    this.parent = parent
    this.width = Spel.gridSize
    this.height = Spel.gridSize
    this.canCollide = false
  }

  teken() {
    let shape = floor(frameCount/4) % this.totalFrames
    const nextX = this.x + (this.orientation == "right" ? Spel.gridSize : this.orientation == "left" ? -Spel.gridSize : 0)
    const nextY = this.y + (this.orientation == "bottom" ? Spel.gridSize : this.orientation == "top" ? -Spel.gridSize : 0)
    const goesOutOfBounds = outOfBounds(nextX,nextY)
    if (this.isLast() && !goesOutOfBounds &&
        (Spel.exits.length == 0 || !objectOverlapsCell(Spel.exits[0],this.x,this.y))) {
      shape += "-end"
    } else {
      shape += "-body"
    }

    push()
      imageMode(CENTER)
      translate(this.x+Spel.gridSize/2,this.y+Spel.gridSize/2)
      if (this.orientation == "top") {
        rotate(270)
      } else if (this.orientation == "right") {
        rotate(0)
      } else if (this.orientation == "bottom") {
        rotate(90)
      } else if (this.orientation == "left") {
        rotate(180)
      }
      const playerHit = Spel.MODE == 2 && Spel.plr && !Spel.plr.hidden &&
        objectOverlapsCell(Spel.plr, this.x, this.y)
      if (playerHit) {
        drawingContext.beginPath()
        drawingContext.rect(-Spel.gridSize/2,-Spel.gridSize/2,Spel.gridSize/2,Spel.gridSize)
        drawingContext.clip()
      }
      image(Spel.laserBeamSprites[shape],0,0,Spel.gridSize,Spel.gridSize)
    pop()

  }

  getArray() {
    return Spel.lasers
  }

  isLast() {
    const cannonLasers = Spel.lasers.filter(laser => laser.parent === this.parent)
    if (cannonLasers[cannonLasers.length-1] === this) {
      return true
    }
    return false
  }
}

class LaserCannon extends Block {
  constructor(x,y) {
    super(x,y)
    this.layer = 1
    this.normallyActive = Spel.buildNormallyActive
    this.orientation = Spel.buildOrientation
    this.rotations = {
      "top": 0,
      "right": 90,
      "bottom": 180,
      "left": 270,
    }
    this.active = this.normallyActive
    this.id = Spel.buildId
  }

  update() {
    if (Spel.gameState.activeIds.includes(this.id)) {
      this.active = !this.normallyActive
    } else {
      this.active = this.normallyActive
    }
  }

  teken() {
    let shape = this.id
    push()
      imageMode(CENTER)
      translate(this.x+Spel.gridSize/2,this.y+Spel.gridSize/2)
      rotate(this.rotations[this.orientation])
      if (this.active) {
        shape = shape + "-charged"
      }
      image(Spel.laserCannonSprites[shape],0,0,Spel.gridSize,Spel.gridSize)
    pop()
  }

  updateBeam() {
    if (Spel.gameState.activeIds.includes(this.id)) {
      this.active = !this.normallyActive
    } else {
      this.active = this.normallyActive
    }
    if (!this.active) {
      return
    }

    let yStep = 0
    let xStep = 0

    if (this.orientation == "top") {
      yStep = -Spel.gridSize
    }
    if (this.orientation == "right") {
      xStep = Spel.gridSize
    }
    if (this.orientation == "bottom") {
      yStep = Spel.gridSize
    }
    if (this.orientation == "left") {
      xStep = -Spel.gridSize
    }

    let x = this.x+xStep
    let y = this.y+yStep

    let laser = new Laser(x,y,this,this.orientation)
    while (validPosition(laser,null,true)) {
      for (let obj of Spel.elecs) {
        if (objectOverlapsCell(laser,obj.x,obj.y)) {
          return
        }
      }
      for (let obj of Spel.elecOrbs) {
        if (objectOverlapsCell(laser,obj.targetX,obj.targetY)) {
          return
        }
      } 
      Spel.lasers.push(laser)
      const hitsPlayer = Spel.MODE == 2 && Spel.plr && !Spel.plr.hidden &&
        !Spel.LEVELCOMPLETE && objectOverlapsCell(Spel.plr, laser.x, laser.y)
      if (hitsPlayer) {
        break
      }
      x += xStep
      y += yStep
      laser = new Laser(x,y,this,this.orientation)
    }
    laser = null
  }

  getArray() {
    return Spel.laserCannons
  }
}

class Entrance {
  constructor() {
    this.x = 0
    this.y = Spel.gridSize*6
    this.layer = 1
    this.width = Spel.gridSize
    this.height = Spel.gridSize*3
    this.open = false
    this.rotation = 0
    this.tick = 0
    this.time = 1
    this.ticksUntilClose = this.time*Spel.targetFrameRate
    this.spriteIndex = 0
    this.previousState = this.open
    this.canCollide = true
  }

  openAndClose() {
    this.open = true
    this.ticksUntilClose = this.time*Spel.targetFrameRate
  }

  update() {
    if (this.ticksUntilClose == 0) {
      this.ticksUntilClose = this.time*Spel.targetFrameRate
      this.open = false
    }

    if ((this.tick % 3 == 0 && this.tick > 0) || this.previousState !== this.open) {
      this.tick = 0
      if (this.spriteIndex == Spel.entranceSprites.length-1) {
        this.spriteIndex = 0
      } else {
        this.spriteIndex++
      }
    }

    if (this.open) {
      if (this.spriteIndex !== 4) {
        this.tick++
      } else {
        this.tick = 0
      }
    } else {
      if (this.spriteIndex !== 0) {
        this.tick++
      } else {
        this.tick = 0
      }
    }

    this.previousState = this.open
    this.ticksUntilClose--
  }

  teken() {
    push()
      imageMode(CENTER)
      translate(this.x + this.width/2,this.y + this.height/2)
      rotate(this.rotation)
      image(Spel.entranceSprites[this.spriteIndex],0,0,Spel.gridSize,Spel.gridSize*3)
    pop()

  }
}

class Plr {
  constructor(x,y) {
    this.layer = 1
    this.targetX = x
    this.targetY = y
    this.x = x
    this.y = y
    this.width = Spel.gridSize
    this.height = Spel.gridSize
    this.spawnX = Spel.gridSize
    this.spawnY = Spel.gridSize*7
    this.previousX = this.spawnX
    this.previousY = this.spawnY
    this.dustTargetX = x
    this.dustTargetY = y
    this.anchored = false
    this.hidden = false
    this.hasMovedOrWaited = false
    this.facing = 'right'
    this.winAnimationTick = 0
    this.falling = false
    this.fallStartedAt = null
  }

  spawn() {
    Spel.entrance.openAndClose()
    this.hidden = false
    this.facing = 'right'
    this.winAnimationTick = 0
    this.falling = false
    this.fallStartedAt = null
    this.targetX = this.spawnX
    this.targetY = this.spawnY
    this.previousX = this.targetX
    this.previousY = this.targetY
    this.hasMovedOrWaited = false
    this.x = -Spel.gridSize
    this.y = this.spawnY
    this.dustTargetX = this.x
    this.dustTargetY = this.y
  }

  teken() {
    if (this.hidden) {
      return
    }

    let shape
    if (Spel.GAMEOVER) {
      shape = floor(frameCount/5) % 4
      shape = shape + "-dead"
    } else {
      shape = floor(frameCount/30) % 2
      shape = shape + "-" + this.facing
    }

    const fallProgress = this.falling
      ? constrain((frameCount - this.fallStartedAt) / (Spel.targetFrameRate * 0.8), 0, 1)
      : 0
    const fallScale = 1 - fallProgress
    push()
      imageMode(CENTER)
      translate(this.x + this.width/2,this.y + this.height/2 - Spel.gridSize/4)
      if (this.falling) {
        tint(255, 1 - fallProgress)
      }
      image(Spel.playerSprites[shape],0,0,Spel.gridSize*1.5*fallScale,Spel.gridSize*1.5*fallScale)
    pop()

    if (this.canInteract()) {
      push()
        textAlign(CENTER,BOTTOM)
        textStyle(BOLD)
        textSize(20*Spel.gridScale)
        stroke(5,10,15)
        strokeWeight(3*Spel.gridScale)
        fill(255)
        text("[E] to interact",this.x+this.width/2,this.y-3*Spel.gridScale+sin(frameCount))
      pop()
    }

    if (Spel.level.currentLevel == 5 && !this.hasMovedOrWaited) {
      push()
        textAlign(CENTER,BOTTOM)
        textStyle(BOLD)
        textSize(25*Spel.gridScale)
        stroke(5,10,15)
        strokeWeight(4*Spel.gridScale)
        fill(255)
        text("press [SPACE] to wait",this.x+this.width/2,this.y-3*Spel.gridScale+sin(frameCount))
      pop()
    }

    if (Spel.level.currentLevel == 1 && !this.hasMovedOrWaited) {
      push()
        textAlign(CENTER,CENTER)
        textStyle(BOLD)
        textSize(30*Spel.gridScale)
        stroke(5,10,15)
        strokeWeight(4*Spel.gridScale)
        fill(255,255,255,0.75)
        text("[WASD]/[ARROW KEYS] to move",Spel.gridWith*Spel.gridSize/2,Spel.gridHeight*Spel.gridSize/2-Spel.gridSize/2+sin(frameCount))
      pop()
    }
  }

  isFacing(obj) {
      let distX = obj.x - this.targetX
      let distY = obj.y - this.targetY
      return (this.facing == 'left' && distX == -Spel.gridSize && distY == 0) ||
        (this.facing == 'right' && distX == Spel.gridSize && distY == 0) ||
        (this.facing == 'top' && distY == -Spel.gridSize && distX == 0) ||
        (this.facing == 'bottom' && distY == Spel.gridSize && distX == 0)
  }

  canInteract() {
    return (Spel.switches.some(obj => this.isFacing(obj)) && !Spel.LEVELCOMPLETE && !Spel.GAMEOVER)
  }

  interact() {
    for (const obj of Spel.switches) {
      if (!this.isFacing(obj)) {
        continue
      }

      if (!Spel.gameState.activeIds.includes(obj.id)) {
        Spel.gameState.activeIds.push(obj.id)
      } else {
        Spel.gameState.activeIds.splice(Spel.gameState.activeIds.indexOf(obj.id),1)
      }
      playSoundEffect("click")
      tick()
    }
  }

  winAnimation() {
    let wireStepsRemaining = 0
    if (Spel.elecOrbs.length > 0) {
      wireStepsRemaining = Spel.wires.length - Spel.wires.indexOf(Spel.elecOrbs[0].currentWire)-1
    }
    if (this.winAnimationTick == 1*Spel.targetFrameRate) {
      this.targetX += Spel.gridSize
    }
    if (this.winAnimationTick >= 1.5*Spel.targetFrameRate) {
      for (let exit of Spel.exits) {
        exit.open = false
      }
      if (wireStepsRemaining > 0) {
        if (round(this.winAnimationTick-1.5*Spel.targetFrameRate) % 2 == 0) {
          Spel.elecOrbs[0].nextWire()
        }
      } else {
        explode()
      }
    }


    this.x += (this.targetX-this.x)/3;
    this.y += (this.targetY-this.y)/3;

    this.winAnimationTick++
  }

  beweeg() {
    this.targetX = constrain(this.targetX,0,Spel.gridSize*Spel.gridWith-Spel.gridSize);
    this.targetY = constrain(this.targetY,0,Spel.gridSize*Spel.gridHeight-Spel.gridSize);
    this.targetY = snapToGrid(this.targetY);
    this.targetX = snapToGrid(this.targetX);

    if ((this.previousX != this.targetX || this.previousY != this.targetY) && !this.collisionCheck()) {
      this.dustTargetX = this.previousX
      this.dustTargetY = this.previousY
      this.hasMovedOrWaited = true
      tick()
      playSoundEffect("step")
    }
    else {
      this.targetX = this.previousX
      this.targetY = this.previousY
    }

    this.hazardCheck()
    
    this.previousX = this.targetX
    this.previousY = this.targetY
    this.x += (this.targetX-this.x)/3;
    this.y += (this.targetY-this.y)/3;

    if (!Spel.GAMEOVER && !Spel.LEVELCOMPLETE &&
        (Math.abs(this.targetX-this.x) > 1 || Math.abs(this.targetY-this.y) > 1) &&
        frameCount % 4 == 0) {
      Spel.dustParticles.push(new DustParticle(
        this.x+this.width/2,
        this.y+this.height/2+Spel.gridSize*0.5-Spel.gridSize/4,
        this.dustTargetX+Spel.gridSize/2,
        this.dustTargetY+Spel.gridSize/2-Spel.gridSize/4
      ))
    }
  }

  collisionCheck() {

    const allObjectArrays = [...Spel.objectArrays, [Spel.entrance]];

    for (const objectArray of allObjectArrays) {
      for (const obj of objectArray) {
        if (obj.canCollide && obj.layer == this.layer && objectOverlapsCell(obj,this.targetX,this.targetY)) {
          return true
        }
      }
    }

    for (let button of Spel.buttons) {
      if (button.x == this.targetX && button.y == this.targetY) {
        if (!button.pressed) {
          playSoundEffect("click")
        }
        button.pressed = true
      }
    }

    for (let exit of Spel.exits) {
      if (objectOverlapsCell(exit,this.targetX,this.targetY)) {
        if (!Spel.LEVELCOMPLETE) {
          Spel.LEVELCOMPLETE = true
          playSoundEffect("win")
        }
      }
    }

    return false
  }

  hazardCheck() {
    if (Spel.LEVELCOMPLETE || Spel.GAMEOVER) {
      return
    }

    const Hazard =
      Spel.elecOrbs.some(orb => orb.targetX == this.targetX && orb.targetY == this.targetY) ||
      Spel.elecs.some(elec => elec.x == this.targetX && elec.y == this.targetY) ||
      Spel.lasers.some(laser => objectOverlapsCell(laser, this.targetX, this.targetY))
    if (Hazard) {
      Spel.GAMEOVER = true
      playSoundEffect("zap")
      playSoundEffect("hurt")
      return
    }

    for (const objectArray of Spel.objectArrays) {
      for (const obj of objectArray) {
        if (obj.canCollide && obj.layer == this.layer && objectOverlapsCell(obj, this.targetX, this.targetY)) {
          Spel.GAMEOVER = true
          playSoundEffect("hurt")
          return
        }
      }
    }

    const hasFloor = Spel.tiles.some(tile =>
      !tile.hidden && tile.x === this.targetX && tile.y === this.targetY
    ) || [...Spel.wires, ...Spel.wireStarts].some(wire =>
      !wire.hidden && objectOverlapsCell(wire, this.targetX, this.targetY)
    )
    if (!hasFloor) {
      Spel.GAMEOVER = true
      this.falling = true
      this.fallStartedAt = frameCount
      playSoundEffect("hurt")
    }

  }
}

class Flashbang {
  constructor() {
    this.x = 0
    this.y = 0
    this.transparency = 0
    this.tick = 0
    this.time = 1.75
  }

  update() {
    if (Spel.flashbangs.length > 1) {
      Spel.flashbangs.splice(0,Spel.flashbangs.length-1)
    }

    let lastTick = this.time * Spel.targetFrameRate
    if (this.tick >= lastTick) {
      Spel.flashbangs.splice(Spel.flashbangs.indexOf(this), 1);
      return
    }

    let progress = this.tick / lastTick;

    this.transparency = Math.pow(progress, 2);
    this.tick++;
    return true
  }

  teken() {
    push();
    fill(255, 255, 255, (1 - this.transparency));
    noStroke();
    rect(0, 0, width, height);
    pop();
  }

  getArray() {
    return Spel.flashbangs
  }
}

class Countdown {
  constructor(number) {
    this.x = width/2
    this.y = height/2
    this.transparency = 0
    this.size = 600*Spel.gridScale
    this.number = number
  }

  update() {
    if (this.transparency >= 1) {
      Spel.countdowns.splice(Spel.countdowns.indexOf(this),1)
    }

    if (Spel.countdowns.length > 1) {
      Spel.countdowns.splice(0,Spel.countdowns.length-1)
    }

    this.size += 5*Spel.gridScale
    this.transparency += 0.04
  }

  teken() {
    push()
    textAlign(CENTER,CENTER)
    fill(255,255,255,1-this.transparency)
    textSize(this.size)
    text(this.number,this.x,this.y)
    pop()
  }

  getArray() {
    return Spel.countdowns
  }
}

class DustParticle {
  constructor(x,y,targetX,targetY) {
    this.x = x + random(-3,3)*Spel.gridScale
    this.y = y
    this.targetX = targetX + random(-0.2,0.2)*Spel.gridSize
    this.targetY = targetY + random(-0.2,0.2)*Spel.gridSize
    this.size = random(10,13)*Spel.gridScale
    this.age = 0
    this.lifetime = round(random(22,30))
    let flightDuration = random(14,18)
    this.gravity = 0.1*Spel.gridScale
    this.velocityX = (this.targetX-this.x)/flightDuration + random(-0.1,0.1)*Spel.gridScale
    this.velocityY = (this.targetY-this.y-0.5*this.gravity*flightDuration*flightDuration)/flightDuration
      + random(-0.1,0.1)*Spel.gridScale
  }

  update() {
    this.age++
    this.x += this.velocityX
    this.y += this.velocityY
    this.velocityX *= 0.98
    this.velocityY += this.gravity

    if (this.age >= this.lifetime) {
      Spel.dustParticles.splice(Spel.dustParticles.indexOf(this),1)
    }
  }

  teken() {
    let remaining = 1-this.age/this.lifetime
    push()
    noStroke()
    fill(150,145,135,180*remaining*remaining)
    ellipse(this.x,this.y,this.size*remaining,this.size*remaining)
    pop()
  }
}

class SmokeParticle {
  constructor(x,y) {
    this.x = x + Spel.gridSize/2
    this.xOffset = floor(random(-60,60))*Spel.gridScale
    this.y = y + Spel.gridSize
    this.rotation = floor(random(0,360))
    this.transparency = 0
    this.time = random(1,2.5)
    this.tick = 0
    this.size = Spel.gridSize
    this.lastTick = this.time * Spel.targetFrameRate
  }

  update() {
    if (this.tick >= this.lastTick) {
      Spel.smokeParticles.splice(Spel.smokeParticles.indexOf(this), 1)
      return
    }

    this.tick++
    this.y -= Spel.gridSize/20
  }

  teken() {

    let progress

    progress = this.tick/this.lastTick
    let transparency
    transparency = this.transparency + (1-this.transparency) * progress

    progress = this.tick/this.lastTick;
    progress = Math.sqrt(progress)
    progress = sin(progress*180)
    let size
    size = this.size * progress;

    progress = this.tick/this.lastTick
    let x
    x = this.x + this.xOffset * progress

    push();
    translate(x,this.y)
    rectMode(CENTER)
    rotate(this.rotation)
    fill(143, 139, 143, (1 - transparency));
    noStroke();
    rect(0,0,size);
    pop();

  }

  getArray() {
    return Spel.smokeParticles
  }
}

class ElecOrb {
  constructor(x,y) {
    this.x = x
    this.y = y
    this.targetX = x
    this.targetY = y
    this.spriteIndex = 0
    this.layer = 1
    this.currentWire
    this.damping = 4
  }

  update() {
    if (Spel.LEVELCOMPLETE && Spel.plr.winAnimationTick >= 1.5*Spel.targetFrameRate) {
      this.damping = 2
    } else {
      this.damping = 4
    }
    if (this.currentWire) {
      this.targetX = this.currentWire.x
      this.targetY = this.currentWire.y
    }

    this.x += (this.targetX-this.x)/this.damping;
    this.y += (this.targetY-this.y)/this.damping;

    if (frameCount % 6 == 0) {
      if (this.spriteIndex == Spel.elecOrbSprites.length-1) {
        this.spriteIndex = 0
      } else {
        this.spriteIndex++
      }
    }
  }

  teken() {
    image(Spel.elecOrbSprites[this.spriteIndex],this.x,this.y,Spel.gridSize,Spel.gridSize)
  }

  nextWire() {
    if (!this.currentWire) {
      Spel.wireStarts[0].electrified = true
      this.currentWire = Spel.wires[0]
      this.targetX = this.currentWire.x
      this.targetY = this.currentWire.y
    }
    else {
      this.currentWire.electrified = true
      this.currentWire.updateElectricity()
      this.currentWire = Spel.wires[Spel.wires.indexOf(this.currentWire)+1]
      this.targetX = this.currentWire.x
      this.targetY = this.currentWire.y
    }
    for (let obj of Spel.sensors) {
      if (obj.x == this.targetX && obj.y == this.targetY) {
        if (!Spel.gameState.activeIds.includes(obj.id)) {
          Spel.gameState.activeIds.push(obj.id)
        } else {
          Spel.gameState.activeIds.splice(Spel.gameState.activeIds.indexOf(obj.id),1)
        }
        playSoundEffect("click")
      }
    }
  }

  getArray() {
    return Spel.elecOrbs
  }
}

class Electricity {
  constructor(parent,shape) {
    this.parent = parent
    this.x = parent.x
    this.y = parent.y
    this.totalFrames = 4
    this.spriteIndex = 0
    this.parent
    this.rotation = 0
    this.shape = shape
    if (shape == 'vertical-charged') {
      this.rotation = 90
    } else if (shape == 'top-right-charged') {
      this.rotation = 0
    } else if (shape == 'bottom-right-charged') {
      this.rotation = 90
    } else if (shape == 'bottom-left-charged') {
      this.rotation = 180
    } else if (shape == 'top-left-charged') {
      this.rotation = 270
    }
  }

  update() {
    this.spriteIndex = floor(frameCount/5) % this.totalFrames
  }

  teken() {
    for (let sensor of Spel.sensors) {
      if (this.x == sensor.x && this.y == sensor.y) {
        return
      }
    }

    let shape
    shape = String(this.spriteIndex)
    if (this.shape !== 'vertical-charged' && this.shape !== 'horizontal-charged') {
      shape = shape + "-corner"
    }

    push()
      imageMode(CENTER)
      translate(this.x+Spel.gridSize/2,this.y+Spel.gridSize/2)
      rotate(this.rotation)
      image(Spel.electricitySprites[shape],0,0,Spel.gridSize,Spel.gridSize)
    pop()
  }

  getArray() {
    return Spel.elecs
  }
}

class TileHighlight {
  constructor(parent) {
    this.x = parent.x
    this.y = parent.y
    this.tick = 0
    this.parent = parent
    this.spriteIndex = 0
  }

  update() {
    if (!this.parent) {
      Spel.tileHighlights.splice(Spel.tileHighlights.indexOf(this),1)
    }

    if (this.tick % 20 == 0) {
      if (this.spriteIndex == Spel.tileHighlightSprites.length-1) {
        this.spriteIndex = 0
      } else {
        this.spriteIndex++
      }
    }

    if (Spel.tileHighlights.length > 1) {
      this.spriteIndex = Spel.tileHighlights[0].spriteIndex
    }

    this.tick++
  }

  teken() {
    image(Spel.tileHighlightSprites[this.spriteIndex],this.x,this.y,Spel.gridSize,Spel.gridSize)
  }

  getArray() {
    return Spel.tileHighlights
  }
}

class TextButton { 
  constructor(x, y, w, h) { 
    this.width = w
    this.height = h
    this.x = x-this.width/2
    this.y = y-this.height/2
    this.hidden = true
    this.hovering = false
    this.mouseWasHeld = false
    this.selected = false
    this.clickable = true
    this.spriteIndex = 0
  } 

  state() {

    if (this.clickable && !this.hidden) {
      this.hoverCheck()

      const leftPressed = mouseIsPressed && mouseButton === LEFT

      if (!this.mouseWasHeld && leftPressed && this.hovering) {
        this.pressedInside = this.hovering
      } else if (!this.hovering) {
        this.pressedInside = false
      }

      if (this.hovering && leftPressed && this.pressedInside) {
        this.spriteIndex = 2
      } else if (this.hovering) {
        this.spriteIndex = 1
      } else {
        this.spriteIndex = 0
      }

      const clicked = !leftPressed && this.mouseWasHeld && this.pressedInside && this.hovering

      if (!leftPressed) {
        this.pressedInside = false
      }
      this.mouseWasHeld = leftPressed

      if (clicked) {
        playSoundEffect("buttonSelect")
        this.action()
      }
    } else {
      this.spriteIndex = 3
    }

  }

  update() {
    this.state()
  }

  hoverCheck() { 
    if (mouseX >= this.x && mouseX <= this.x + this.width && 
        mouseY >= this.y && mouseY <= this.y + this.height) { 
      this.hovering = true
    } else { 
      this.hovering = false
    } 
  } 

  getArray() {
    return Spel.textButtons
  }
}

class NextLevelButton extends TextButton {
  constructor(x,y) {
    super(x,y,Spel.gridSize*6,Spel.gridSize*3)
  }

  update() {
    this.clickable = Spel.levels[Spel.level.currentLevel+1]
    this.hidden = !Spel.LEVELCOMPLETE || Spel.LEVELEDITOR || !Spel.levels[Spel.level.currentLevel+1]

    super.update()
  }

  teken() {

    if (this.hidden) return

    image(Spel.nextLevelButtonSprites[this.spriteIndex],this.x,this.y+sin(frameCount)*5,this.width,this.height)
  }

  action() {
    Spel.level.currentLevel++
    loadLevel(Spel.level.currentLevel)
  }

  hoverCheck() { 
    if (mouseX >= this.x && mouseX <= this.x + this.width && 
        mouseY >= (this.y+sin(frameCount)*5) && mouseY <= (this.y+sin(frameCount)*5) + this.height) { 
      this.hovering = true
    } else { 
      this.hovering = false
    } 
  } 
}

class StartButton extends TextButton {
  constructor(x,y) {
    super(x,y,Spel.gridSize*12.5,Spel.gridSize*3)
    this.clickable = false
  }

  update() {
    this.clickable = Spel.bombConnected
    this.hidden = (Spel.MODE !== 1)

    super.update()
  }

  state() {

    if (this.clickable && !this.hidden) {
      this.hoverCheck()

      const leftPressed = mouseIsPressed && mouseButton === LEFT

      if (!this.mouseWasHeld && leftPressed && this.hovering) {
        this.pressedInside = this.hovering
      } else if (!this.hovering) {
        this.pressedInside = false
      }

      if (this.hovering && leftPressed && this.pressedInside) {
        this.spriteIndex = 2
      } else if (this.hovering) {
        this.spriteIndex = 1
      } else {
        this.spriteIndex = 0
      }

      const clicked = !leftPressed && this.mouseWasHeld && this.pressedInside && this.hovering

      if (!leftPressed) {
        this.pressedInside = false
      }
      this.mouseWasHeld = leftPressed

      if (clicked) {
        this.action()
      }
    } else {
      this.spriteIndex = 3
    }

  }

  teken() {

    if (this.hidden) return

    image(Spel.startButtonSprites[this.spriteIndex],this.x,this.y,this.width,this.height)
  }

  action() {
    SetMode(2)
  }
}

class MenuStartButton extends TextButton {
  constructor(x,y) {
    super(x,y,Spel.gridSize*6*1.5,Spel.gridSize*2*1.5)
  }

  update() {
    this.hidden = (Spel.MODE !== 0)

    super.update()
  }

  teken() {

    if (this.hidden) return

    image(Spel.menuStartButtonSprites[this.spriteIndex],this.x,this.y,this.width,this.height)
  }

  action() {
    loadLevel(1)
    SetMode(1)
  }
}

class LevelSelectButton extends TextButton {
  constructor(x,y) {
    super(x,y,Spel.gridSize*6*1.5,Spel.gridSize*2*1.5)
  }

  update() {
    this.hidden = (Spel.MODE !== 0)

    super.update()
  }

  teken() {

    if (this.hidden) return

    image(Spel.levelSelectButtonSprites[this.spriteIndex],this.x,this.y,this.width,this.height)
  }

  action() {
    SetMode("LEVELSELECT")
  }
}

class MenuButton extends TextButton {
  constructor(x,y) {
    super(x,y,Spel.gridSize*6,Spel.gridSize*1.5)
  }

  update() {
    this.hidden = (Spel.MODE == 0 || Spel.MODE == "LEVELSELECT")

    super.update()
  }

  teken() {

    if (this.hidden) return

    image(Spel.menuButtonSprites[this.spriteIndex],this.x,this.y,this.width,this.height)
  }

  action() {
    SetMode(0)
  }
}

class BackButton extends TextButton {
  constructor(x,y) {
    super(x,y,Spel.gridSize*6,Spel.gridSize*1.5)
  }

  update() {
    this.hidden = (Spel.MODE !== "LEVELSELECT")

    super.update()
  }

  teken() {

    if (this.hidden) return

    image(Spel.backButtonSprites[this.spriteIndex],this.x,this.y,this.width,this.height)
  }

  action() {
    SetMode(0)
  }
}

class LevelButton extends TextButton {
  constructor(x,y,lvl) {
    super(x,y,Spel.gridSize*5*1.5,Spel.gridSize*3.5*1.5)
    this.level = lvl
  }

  update() {
    this.hidden = (Spel.MODE !== "LEVELSELECT")

    super.update()
  }

  teken() {

    if (this.hidden) return

    image(Spel.levelButtonSprites[this.spriteIndex], this.x,this.y,this.width,this.height)

    let digits = this.level.toString();
    let spacing = 50
    let startX = this.x + (this.width-(digits.length - 1)*spacing)/2-this.width/2

    for (let a = 0; a < digits.length; a++) {
      let digit = parseInt(digits[a]);
      image(Spel.numberSprites[digit],startX + a*spacing,this.y,this.width,this.height);
    }
  }

  action() {
    loadLevel(this.level)
  }
}

class QuestionMarkButton extends TextButton {
  constructor(x,y) {
    super(x,y,Spel.gridSize*1.25,Spel.gridSize*1.25)
  }

  update() {
    this.hidden = (Spel.MODE !== "LEVELSELECT")

    super.update()
  }

  teken() {

    if (this.hidden) return

    image(Spel.questionMarkSprites[this.spriteIndex], this.x,this.y,this.width,this.height)

  }

  action() {
    openEditor(Spel.levels[0])
  }
}

class LevelEditorButton extends TextButton {
  constructor(x,y) {
    super(x,y,Spel.gridSize*6*1.5,Spel.gridSize*2*1.5)
  }

  update() {
    this.hidden = (Spel.MODE !== 0)

    super.update()
  }

  teken() {

    if (this.hidden) return

    image(Spel.levelEditorButtonSprites[this.spriteIndex], this.x,this.y,this.width,this.height)

  }

  action() {
    openEditor()
  }
}

