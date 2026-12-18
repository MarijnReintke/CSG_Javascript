const ESCAPEPROTOCOL_ASSET_BASE = new URL("spelAssets/", document.currentScript.src)

// Set either path relative to spelAssets/ to use a custom background image.
const backgroundImagePaths = {
  menuAndEditor: null,
  otherModes: null
}

function gameAssetPath(path) {
  return new URL(path, ESCAPEPROTOCOL_ASSET_BASE).href
}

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

class Fuse extends Block {
  constructor(x,y) {
    super(x,y)

    this.layer = 1
    this.electrified = false
    this.origin;
    this.canCollide = false
    this.shape
    if (Spel.fuses.length > 0) {
      this.origin = Spel.fuses[0].origin
    }
  }

  validPosition() {
    if (!hasFloorUnder(this)) {
      return false
    }

    const collidableObjects = [Spel.fuses,Spel.fuseAttachments,Spel.obstructions,Spel.doors,Spel.buttons,Spel.exits,[Spel.entrance],Spel.switches,Spel.laserCannons]

    for (let array of collidableObjects) {
      for (let obj of array) {
        if (objectOverlapsCell(obj,this.x,this.y)) {
          return false
        }
      }
    }

    if (Spel.fuseAttachments.length == 0) {
      return false
    }

    if (Spel.fuses.length == 0) {
      for (var a=0;a < Spel.fuseAttachments.length;a++) {
        if ((abs(this.x-Spel.fuseAttachments[a].x) + abs(this.y-Spel.fuseAttachments[a].y)) == Spel.gridSize) {
          this.origin = Spel.fuseAttachments[a]
          return true
        }
      }
    }
    else {
      if ((abs(this.x-Spel.fuses[Spel.fuses.length-1].x) + abs(this.y-Spel.fuses[Spel.fuses.length-1].y)) == Spel.gridSize) {
        return true
      }
    }

    return false
  }

  getArray() {
    return Spel.fuses
  }

  teken() {
    if (Spel.fuseAttachments.includes(this.origin)) {
      image(Spel.wireSprites[this.shape],this.x,this.y,Spel.gridSize,Spel.gridSize)
      const elec = Spel.elecs.find(elec => elec.parent == this)
      if (elec) {
        elec.teken()
      }
    }
  }

  update() {
    if (!Spel.fuseAttachments.includes(this.origin)) {
      Spel.fuses.splice(0, Spel.fuses.length)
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
    const fuseIndex = Spel.fuses.indexOf(this)

    let previousFuse = null
    let nextFuse = null

    if (fuseIndex === 0) {
      previousFuse = this.origin
    } else {
      previousFuse = Spel.fuses[fuseIndex - 1]
    }

    if (fuseIndex + 1 < Spel.fuses.length) {
      nextFuse = Spel.fuses[fuseIndex + 1]
    }

    let prevDx = 0
    let prevDy = 0
    if (previousFuse) {
      prevDx = previousFuse.x - this.x
      prevDy = previousFuse.y - this.y
    }

    let nextDx = 0
    let nextDy = 0
    if (nextFuse) {
      nextDx = nextFuse.x - this.x
      nextDy = nextFuse.y - this.y
    }

    let shape

    if (previousFuse && nextFuse) {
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
    } else if (previousFuse) {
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

class FuseAttachment extends Block {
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
    let previousFuse = true
    let nextFuse = null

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

    if (Spel.fuses.length > 0 && Spel.fuseAttachments.indexOf(this) == 0) {
      nextFuse = Spel.fuses[0]
    }

    let nextDx = 0
    let nextDy = 0
    if (nextFuse) {
      nextDx = nextFuse.x - this.x
      nextDy = nextFuse.y - this.y
    }

    let shape

    if (previousFuse && nextFuse) {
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
    } else if (previousFuse) {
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
    return Spel.fuseAttachments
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
    let fuseStepsRemaining = 0
    if (Spel.elecOrbs.length > 0) {
      fuseStepsRemaining = Spel.fuses.length - Spel.fuses.indexOf(Spel.elecOrbs[0].currentFuse)-1
    }
    if (this.winAnimationTick == 1*Spel.targetFrameRate) {
      this.targetX += Spel.gridSize
    }
    if (this.winAnimationTick >= 1.5*Spel.targetFrameRate) {
      for (let exit of Spel.exits) {
        exit.open = false
      }
      if (fuseStepsRemaining > 0) {
        if (round(this.winAnimationTick-1.5*Spel.targetFrameRate) % 2 == 0) {
          Spel.elecOrbs[0].nextFuse()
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
    ) || [...Spel.fuses, ...Spel.fuseAttachments].some(wire =>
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
    this.currentFuse
    this.damping = 4
  }

  update() {
    if (Spel.LEVELCOMPLETE && Spel.plr.winAnimationTick >= 1.5*Spel.targetFrameRate) {
      this.damping = 2
    } else {
      this.damping = 4
    }
    if (this.currentFuse) {
      this.targetX = this.currentFuse.x
      this.targetY = this.currentFuse.y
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

  nextFuse() {
    if (!this.currentFuse) {
      Spel.fuseAttachments[0].electrified = true
      this.currentFuse = Spel.fuses[0]
      this.targetX = this.currentFuse.x
      this.targetY = this.currentFuse.y
    }
    else {
      this.currentFuse.electrified = true
      this.currentFuse.updateElectricity()
      this.currentFuse = Spel.fuses[Spel.fuses.indexOf(this.currentFuse)+1]
      this.targetX = this.currentFuse.x
      this.targetY = this.currentFuse.y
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

class Spel {
  static targetFrameRate = 60
  static plr = null
  static entrance = null
  static gridSize = 32
  static gridScale = Spel.gridSize / 40
  static gridWith = 28
  static gridHeight = 16
  static keyBaseCooldown = 0.03
  static keyRepeatInterval = 0.15
  static keyCooldown = 0
  static heldMoveCooldown = 0
  static MODE = 0
  static GAMEOVER = false
  static LEVELCOMPLETE = false
  static LEVELEDITOR = false
  static hasContinued = false
  static menuBorderTransitionStartedAt = null
  static deathMusicFadeStartedAt = null
  static deathMusicFadeCompleted = false
  static deathMusicFadeTracks = []
  static bombConnected = false
  static fuseSelected = false
  static selectedObject = null
  static currentObject = null
  static moves = 0
  static level = {
    currentLevel: 0,
    wireLimit: 99,
    wireInterval: 2,
    name: "Untitled",
  }
  static gameState = {
    activeIds: [],
    movesBeforeInterval: Spel.level.wireInterval,
  }
  static gameStates = []
  static currentLayer = 1
  static maxLayer = 1
  static shakeIntensity = 0
  static buildOrientation = 'top'
  static buildId = 0
  static buildNormallyActive = false
  static obstructions = []
  static fuses = []
  static bombs = []
  static tiles = []
  static fuseAttachments = []
  static flashbangs = []
  static countdowns = []
  static doors = []
  static smokeParticles = []
  static dustParticles = []
  static elecOrbs = []
  static elecs = []
  static tileHighlights = []
  static exits = []
  static buttons = []
  static textButtons = []
  static switches = []
  static laserCannons = []
  static lasers = []
  static sensors = []
  static objects = [Bomb, Button, Door, Exit, FuseAttachment, LaserCannon, Obstruction, Sensor, Switch, Tile]
  static objectArrays = []
  static debug = false
  static levels = []
  static dynamiteSprites = []
  static elecOrbSprites = []
  static electricitySprites = []
  static tileHighlightSprites = []
  static doorSprites = []
  static entranceSprites = []
  static exitSprites = []
  static buttonSprites = []
  static nextLevelButtonSprites = []
  static startButtonSprites = []
  static tileSprites = []
  static obstructionSprites = []
  static menuStartButtonSprites = []
  static levelSelectButtonSprites = []
  static backButtonSprites = []
  static menuButtonSprites = []
  static levelButtonSprites = []
  static numberSprites = []
  static questionMarkSprites = []
  static levelEditorButtonSprites = []
  static indicatorSprites = []
  static sensorSprites = []
  static laserCannonSprites = []
  static switchSprites = []
  static laserBeamSprites = []
  static sensorIndicatorSprites = []
  static playerSprites = []
  static wireSprites = null
  static arrowPNG = null
  static grayscaleArrowPNG = null
  static backgroundImages = {
    menuAndEditor: null,
    otherModes: null
  }
  static canvas = null
  static widthOffset = 0
  static heightOffset = 0
  static nextLevelButton = null
  static startButton = null
  static menuStartButton = null
  static levelSelectButton = null
  static levelEditorButton = null
  static menuButton = null
  static backButton = null
  static questionMarkButton = null
  static importFileInput = null
  static fps = 0
  static fuse = null
  static selectedDeleteObject = null
  static explosionTick = 0
  static explosionSoundPlayed = false
  static editorSave = null
  static playtesting = false
  static activeField = null
  static editorMessage = ""
  static editorMessageSetAt = 0
  static editorMessageDuration = 0
  static placementHint = ""
  static placementHintSetAt = 0
  static placementHintDuration = 2000
  static tooltipInterval = 15000
  static tooltipIndex = 0
  static tooltipShownAt = 0
  static editorTooltips = [
    "TIP: You can drag a .json file onto the game to load a level.",
    "TIP: Press [TAB] to cycle between these faster!",
    "TIP: Hold [SPACE] to show only the layer you're working on!",
    "TIP: Dont be afraid to close the editor at any time, your progress will be saved!",
    "TIP: Liking the game so far? Consider sharing with friends!",
    "TIP: When drawing the wire, try testing out the pathfinding by clicking an empty cell and seeing if the wire can reach it!",
    "FUN FACT: This was originally gonna be a 2D platformer, but I found another game and got inspired to make this instead.",
    "TIP: Try changing the Name, Wire limit and Interval of the level!",
    "FUN FACT: This editor was only going to be for me to make levels for the game, but I thought why not make it a feature!?",
    "TIP: You can hold down the movement keys!",
    "IMPORTANT: Blowing up the room is required!",
    "???: You can click the [QUESTION MARK] in Level Select to end the cycle.",
  ]
  static previewLayer = 1
  static confirmNewUntil = 0
}


function preload() {
  let children
  
  children = 7
  for (var a=0;a<children;a++) {
    var json = loadJSON(gameAssetPath('levels/') + a + '.json')
    Spel.levels.push(json)
  }

  children = 7
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/dynamite/') + a + '.png')
    Spel.dynamiteSprites.push(png)
  }

  children = 3
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/elecOrb/') + a + '.png')
    Spel.elecOrbSprites.push(png)
  }

  children = 4
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/tileHighlight/') + a + '.png')
    Spel.tileHighlightSprites.push(png)
  }

  children = 8
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/door/') + a + '.png')
    Spel.doorSprites.push(png)
  }

  children = 8
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/entrance/') + a + '.png')
    Spel.entranceSprites.push(png)
  }

  children = 8
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/exit/') + a + '.png')
    Spel.exitSprites.push(png)
  }

  children = 2
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/button/') + a + '.png')
    Spel.buttonSprites.push(png)
  }

  children = 4
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/nextLevelButton/') + a + '.png')
    Spel.nextLevelButtonSprites.push(png)
  }

  children = 4
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/startButton/') + a + '.png')
    Spel.startButtonSprites.push(png)
  }

  children = 3
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/menuStartButton/') + a + '.png')
    Spel.menuStartButtonSprites.push(png)
  }

  children = 3
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/levelSelectButton/') + a + '.png')
    Spel.levelSelectButtonSprites.push(png)
  }

  children = 2
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/tile/') + a + '.png')
    Spel.tileSprites.push(png)
  }

  children = 1
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/obstruction/') + a + '.png')
    Spel.obstructionSprites.push(png)
  }

  children = 3
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/backButton/') + a + '.png')
    Spel.backButtonSprites.push(png)
  }

  children = 3
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/menuButton/') + a + '.png')
    Spel.menuButtonSprites.push(png)
  }

  children = 3
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/levelButton/') + a + '.png')
    Spel.levelButtonSprites.push(png)
  }

  children = 10
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/numbers/') + a + '.png')
    Spel.numberSprites.push(png)
  }

  children = 3
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/questionMarkButton/') + a + '.png')
    Spel.questionMarkSprites.push(png)
  }

  children = 3
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/levelEditorButton/') + a + '.png')
    Spel.levelEditorButtonSprites.push(png)
  }

  children = 7
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/indicators/') + a + '.png')
    Spel.indicatorSprites.push(png)
  }

  children = 7
  for (var a=0;a<children;a++) {
    var png = loadImage(gameAssetPath('sprites/sensorIndicators/') + a + '.png')
    Spel.sensorIndicatorSprites.push(png)
  }

  Spel.sensorSprites = {
    "0": loadImage(gameAssetPath('sprites/sensors/0.png')),
    "0-charged": loadImage(gameAssetPath('sprites/sensors/0-charged.png')),
    "1": loadImage(gameAssetPath('sprites/sensors/1.png')),
    "1-charged": loadImage(gameAssetPath('sprites/sensors/1-charged.png')),
    "2": loadImage(gameAssetPath('sprites/sensors/2.png')),
    "2-charged": loadImage(gameAssetPath('sprites/sensors/2-charged.png')),
    "3": loadImage(gameAssetPath('sprites/sensors/3.png')),
    "3-charged": loadImage(gameAssetPath('sprites/sensors/3-charged.png')),
    "4": loadImage(gameAssetPath('sprites/sensors/4.png')),
    "4-charged": loadImage(gameAssetPath('sprites/sensors/4-charged.png')),
    "5": loadImage(gameAssetPath('sprites/sensors/5.png')),
    "5-charged": loadImage(gameAssetPath('sprites/sensors/5-charged.png')),
    "6": loadImage(gameAssetPath('sprites/sensors/6.png')),
    "6-charged": loadImage(gameAssetPath('sprites/sensors/6-charged.png'))
  }

  Spel.switchSprites = {
    "0": loadImage(gameAssetPath('sprites/switch/0.png')),
    "0-highlighted": loadImage(gameAssetPath('sprites/switch/0-highlighted.png')),
    "1": loadImage(gameAssetPath('sprites/switch/1.png')),
    "1-highlighted": loadImage(gameAssetPath('sprites/switch/1-highlighted.png'))
  }

  Spel.laserCannonSprites = {
    "0": loadImage(gameAssetPath('sprites/laserCannon/0.png')),
    "0-charged": loadImage(gameAssetPath('sprites/laserCannon/0-charged.png')),
    "1": loadImage(gameAssetPath('sprites/laserCannon/1.png')),
    "1-charged": loadImage(gameAssetPath('sprites/laserCannon/1-charged.png')),
    "2": loadImage(gameAssetPath('sprites/laserCannon/2.png')),
    "2-charged": loadImage(gameAssetPath('sprites/laserCannon/2-charged.png')),
    "3": loadImage(gameAssetPath('sprites/laserCannon/3.png')),
    "3-charged": loadImage(gameAssetPath('sprites/laserCannon/3-charged.png')),
    "4": loadImage(gameAssetPath('sprites/laserCannon/4.png')),
    "4-charged": loadImage(gameAssetPath('sprites/laserCannon/4-charged.png')),
    "5": loadImage(gameAssetPath('sprites/laserCannon/5.png')),
    "5-charged": loadImage(gameAssetPath('sprites/laserCannon/5-charged.png')),
    "6": loadImage(gameAssetPath('sprites/laserCannon/6.png')),
    "6-charged": loadImage(gameAssetPath('sprites/laserCannon/6-charged.png'))
  }

  Spel.electricitySprites = {
    "0": loadImage(gameAssetPath('sprites/electricity/0.png')),
    "0-corner": loadImage(gameAssetPath('sprites/electricity/0-corner.png')),
    "1": loadImage(gameAssetPath('sprites/electricity/1.png')),
    "1-corner": loadImage(gameAssetPath('sprites/electricity/1-corner.png')),
    "2": loadImage(gameAssetPath('sprites/electricity/2.png')),
    "2-corner": loadImage(gameAssetPath('sprites/electricity/2-corner.png')),
    "3": loadImage(gameAssetPath('sprites/electricity/3.png')),
    "3-corner": loadImage(gameAssetPath('sprites/electricity/3-corner.png')),
  }

  Spel.wireSprites = {
    "horizontal": loadImage(gameAssetPath('sprites/wire/horizontal.png')),
    "vertical": loadImage(gameAssetPath('sprites/wire/vertical.png')),
    "top-left": loadImage(gameAssetPath('sprites/wire/top-left.png')),
    "top-right": loadImage(gameAssetPath('sprites/wire/top-right.png')),
    "bottom-left": loadImage(gameAssetPath('sprites/wire/bottom-left.png')),
    "bottom-right": loadImage(gameAssetPath('sprites/wire/bottom-right.png')),
    "left-end": loadImage(gameAssetPath('sprites/wire/left-end.png')),
    "right-end": loadImage(gameAssetPath('sprites/wire/right-end.png')),
    "top-end": loadImage(gameAssetPath('sprites/wire/top-end.png')),
    "bottom-end": loadImage(gameAssetPath('sprites/wire/bottom-end.png')),
    "horizontal-charged": loadImage(gameAssetPath('sprites/wire/horizontal-charged.png')),
    "vertical-charged": loadImage(gameAssetPath('sprites/wire/vertical-charged.png')),
    "top-left-charged": loadImage(gameAssetPath('sprites/wire/top-left-charged.png')),
    "top-right-charged": loadImage(gameAssetPath('sprites/wire/top-right-charged.png')),
    "bottom-left-charged": loadImage(gameAssetPath('sprites/wire/bottom-left-charged.png')),
    "bottom-right-charged": loadImage(gameAssetPath('sprites/wire/bottom-right-charged.png')),
    "left-end-charged": loadImage(gameAssetPath('sprites/wire/left-end-charged.png')),
    "right-end-charged": loadImage(gameAssetPath('sprites/wire/right-end-charged.png')),
    "top-end-charged": loadImage(gameAssetPath('sprites/wire/top-end-charged.png')),
    "bottom-end-charged": loadImage(gameAssetPath('sprites/wire/bottom-end-charged.png')),
  }

  Spel.laserBeamSprites = {
    "0-body": loadImage(gameAssetPath('sprites/laserBeam/0-body.png')),
    "1-body": loadImage(gameAssetPath('sprites/laserBeam/1-body.png')),
    "2-body": loadImage(gameAssetPath('sprites/laserBeam/2-body.png')),
    "3-body": loadImage(gameAssetPath('sprites/laserBeam/3-body.png')),
    "4-body": loadImage(gameAssetPath('sprites/laserBeam/4-body.png')),
    "0-end": loadImage(gameAssetPath('sprites/laserBeam/0-end.png')),
    "1-end": loadImage(gameAssetPath('sprites/laserBeam/1-end.png')),
    "2-end": loadImage(gameAssetPath('sprites/laserBeam/2-end.png')),
    "3-end": loadImage(gameAssetPath('sprites/laserBeam/3-end.png')),
    "4-end": loadImage(gameAssetPath('sprites/laserBeam/4-end.png')),
  }

  Spel.playerSprites = {
    "0-bottom" : loadImage(gameAssetPath('sprites/player/0-bottom.png')),
    "0-top" : loadImage(gameAssetPath('sprites/player/0-top.png')),
    "0-left" : loadImage(gameAssetPath('sprites/player/0-left.png')),
    "0-right" : loadImage(gameAssetPath('sprites/player/0-right.png')),
    "1-bottom" : loadImage(gameAssetPath('sprites/player/1-bottom.png')),
    "1-top" : loadImage(gameAssetPath('sprites/player/1-top.png')),
    "1-left" : loadImage(gameAssetPath('sprites/player/1-left.png')),
    "1-right" : loadImage(gameAssetPath('sprites/player/1-right.png')),
    "0-dead" : loadImage(gameAssetPath('sprites/player/0-dead.png')),
    "1-dead" : loadImage(gameAssetPath('sprites/player/1-dead.png')),
    "2-dead" : loadImage(gameAssetPath('sprites/player/2-dead.png')),
    "3-dead" : loadImage(gameAssetPath('sprites/player/3-dead.png')),
  }

  Spel.backgroundMusic = {
    "menu": loadSound(gameAssetPath('sounds/background/Menu.mp3')),
    "levelEditor": loadSound(gameAssetPath('sounds/background/LevelEditor.mp3')),
    "gameCalm": loadSound(gameAssetPath('sounds/background/GameCalm.mp3')),
    "gameIntense": loadSound(gameAssetPath('sounds/background/GameIntense.mp3')),
  }

  Spel.soundEffects = {
    "countdown5": loadSound(gameAssetPath('sounds/effects/countdown5.wav')),
    "countdown4": loadSound(gameAssetPath('sounds/effects/countdown4.wav')),
    "countdown3": loadSound(gameAssetPath('sounds/effects/countdown3.wav')),
    "countdown2": loadSound(gameAssetPath('sounds/effects/countdown2.wav')),
    "countdown1": loadSound(gameAssetPath('sounds/effects/countdown1.wav')),
    "explosion": loadSound(gameAssetPath('sounds/effects/explosion.wav')),
    "zap": loadSound(gameAssetPath('sounds/effects/zap.wav')),
    "hurt": loadSound(gameAssetPath('sounds/effects/hurt.mp3')),
    "buttonSelect": loadSound(gameAssetPath('sounds/effects/buttonSelect.mp3')),
    "win": loadSound(gameAssetPath('sounds/effects/win.mp3')),
    "step": loadSound(gameAssetPath('sounds/effects/step.wav')),
    "click": loadSound(gameAssetPath('sounds/effects/click.wav')),
    "undo": loadSound(gameAssetPath('sounds/effects/undo.wav'))
  }

  Spel.arrowPNG = loadImage(gameAssetPath('arrow.png'))
  if (backgroundImagePaths.menuAndEditor) {
    Spel.backgroundImages.menuAndEditor = loadImage(gameAssetPath(backgroundImagePaths.menuAndEditor))
  }
  if (backgroundImagePaths.otherModes) {
    Spel.backgroundImages.otherModes = loadImage(gameAssetPath(backgroundImagePaths.otherModes))
  }
}

function setup() {
  Spel.canvas = createCanvas(Spel.gridWith*Spel.gridSize+230*Spel.gridScale,Spel.gridHeight*Spel.gridSize+300*Spel.gridScale);
  Spel.grayscaleArrowPNG = Spel.arrowPNG.get()
  Spel.grayscaleArrowPNG.filter(GRAY)
  Spel.widthOffset = 230*Spel.gridScale/2
  Spel.heightOffset = 300*Spel.gridScale/2-Spel.gridSize
  Spel.canvas.parent('processing');
  textFont("Courier");
  textSize(40);
  noStroke();
  colorMode(RGB,255,255,255,1)
  frameRate(Spel.targetFrameRate)
  noSmooth();
  angleMode(DEGREES)

  for (let obj of Spel.objects) {
    obj = new obj()
    Spel.objectArrays.push(obj.getArray())
  }

  Spel.plr = new Plr(0,0)
  Spel.entrance = new Entrance()
  Spel.nextLevelButton = new NextLevelButton(width/2,height/2+40*Spel.gridScale)
  Spel.startButton = new StartButton(width-Spel.gridSize*8,height-Spel.gridSize*2.5)
  Spel.menuStartButton = new MenuStartButton(width/2-Spel.gridSize*4*1.5,height/2+Spel.gridSize)
  Spel.levelSelectButton = new LevelSelectButton(width/2+Spel.gridSize*4*1.5,height/2+Spel.gridSize)
  Spel.levelEditorButton = new LevelEditorButton(width/2,height/2+Spel.gridSize*5)
  Spel.menuButton = new MenuButton(width-Spel.gridSize*3.5,Spel.gridSize*1.25)
  Spel.backButton = new BackButton(Spel.gridSize*3.5,Spel.gridSize*1.25)
  // Spel.questionMarkButton = new QuestionMarkButton(width-Spel.gridSize*0.75,height-Spel.gridSize*0.75)
  Spel.textButtons.push(Spel.nextLevelButton, Spel.startButton, Spel.menuStartButton, Spel.levelSelectButton, Spel.menuButton, Spel.backButton, Spel.levelEditorButton)
  let xAmount = 3
  let yAmount = 2
  let buttonWidth = Spel.gridSize*5*1.5
  let buttonHeight = Spel.gridSize*3.5*1.5
  let xSpacing = 50
  let ySpacing = 50
  let lvl = 1
  for (var a=0;a<yAmount;a++) {
    let y = a*buttonHeight+(height/2-yAmount*buttonHeight/2+buttonHeight/2-ySpacing*(yAmount-1)/2) + (a*ySpacing)
    for (var b=0;b<xAmount;b++) {
      let x = b*buttonWidth+(width/2-xAmount*buttonWidth/2+buttonWidth/2-xSpacing*(xAmount-1)/2) + (b*xSpacing)
      const levelButton = new LevelButton(x,y,lvl)
      Spel.textButtons.push(levelButton)
      lvl += 1
    }
  }

  setupEditor()

  SetMode(0)

  for (let music of Object.values(Spel.backgroundMusic)) {
    music.setLoop(true)
    music.setVolume(0.1)
  }
}

function draw() {
  Spel.fps = round(frameRate())
  drawBackground()

  if (!Spel.hasContinued) {
    pressAnyKeyToContinue()
    return
  } else if (Spel.MODE == 0) {
    menu()
  } else if (Spel.MODE == "LEVELSELECT") {
    levelSelect()
  } else if (Spel.MODE == 3 || Spel.MODE == 4) {
    editorLoop()
  } else if (Spel.MODE == 1 || Spel.MODE == 2) {
    gameLoop()
  }

  for (let textButton of Spel.textButtons) {
    textButton.update()
    textButton.teken()
  }

  if (Spel.MODE == 0) {
    drawMenuBorders()
  }

}

function switchBackgroundMusic(mode) {
  if (!Spel.hasContinued) {
    return
  }

  resetDeathMusicFade()
  const music = getBackgroundMusic(mode)

  for (let mus of Object.values(Spel.backgroundMusic)) {
    if (mus !== music && mus.isPlaying()) {
      mus.stop()
    }
  }
  if (!music.isPlaying()) {
    music.loop()
  }
}

function getBackgroundMusic(mode) {
  if (mode == 3 || mode == 4) {
    return Spel.backgroundMusic.levelEditor
  } else if (mode == 2) {
    return Spel.backgroundMusic.gameIntense
  } else if (mode == 1) {
    return Spel.backgroundMusic.gameCalm
  }
  return Spel.backgroundMusic.menu
}

function fadeMusicBackIn() {
  Spel.deathMusicFadeStartedAt = null
  Spel.deathMusicFadeCompleted = false
  Spel.deathMusicFadeTracks = []
  const music = getBackgroundMusic(Spel.MODE)

  for (const track of Object.values(Spel.backgroundMusic)) {
    track.rate(1)
    if (track !== music) {
      if (track.isPlaying()) {
        track.stop()
      }
      track.setVolume(0.1)
    }
  }

  music.setVolume(0)
  if (!music.isPlaying()) {
    music.loop()
  }
  music.setVolume(0.1, 1)
}

function resetDeathMusicFade() {
  Spel.deathMusicFadeStartedAt = null
  Spel.deathMusicFadeCompleted = false
  Spel.deathMusicFadeTracks = []
  for (const music of Object.values(Spel.backgroundMusic)) {
    music.rate(1)
    music.setVolume(0.1)
  }
}

function updateDeathMusicFade() {
  if (Spel.deathMusicFadeCompleted) {
    return
  }

  if (Spel.deathMusicFadeStartedAt === null) {
    Spel.deathMusicFadeStartedAt = millis()
    Spel.deathMusicFadeTracks = Object.values(Spel.backgroundMusic).filter(music => music.isPlaying())
    for (const music of Spel.deathMusicFadeTracks) {
      music.setVolume(0, 1)
    }
  }

  const progress = Math.min((millis() - Spel.deathMusicFadeStartedAt) / 2000, 1)
  for (const music of Spel.deathMusicFadeTracks) {
    music.rate(1 - 0.4 * progress)
  }

  if (progress === 1) {
    for (const music of Spel.deathMusicFadeTracks) {
      if (music.isPlaying()) {
        music.stop()
      }
    }
    Spel.deathMusicFadeCompleted = true
  }
}

function startMusic() {
  Spel.menuBorderTransitionStartedAt = millis()
  Spel.hasContinued = true
  switchBackgroundMusic(Spel.MODE)
}

function playSoundEffect(name) {
  const effect = Spel.soundEffects[name]
  if (!effect) {
    return
  }

  if (name == "explosion") {
    effect.setVolume(0.5)
  } else if (name == 'countdown1' || name == 'countdown2' || name == 'countdown3' || name == 'countdown4' || name == 'countdown5') {
    effect.setVolume(0.1)
  } else if (name == 'hurt') {
    effect.setVolume(0.2)
  } else if (name == 'buttonSelect') {
    effect.setVolume(0.075)
    effect.rate(0.45)
  } else if (name == 'zap') {
    effect.setVolume(0.2)
  } else if (name == 'undo') {
    effect.setVolume(0.5)
    effect.rate(random(0.8,1.2))
  } else {
    effect.setVolume(0.3)
  }
  if (name == "step") {
    effect.rate(random(0.8,1.2))
    effect.setVolume(0.4)
  }
  effect.stop()
  effect.play()
}

function stopSoundEffects() {
  for (const [name, effect] of Object.entries(Spel.soundEffects)) {
    if (name == "buttonSelect") {
      continue
    }
    if (effect.isPlaying()) {
      effect.stop()
    }
  }
}

function drawBackground() {
  const isMenuOrEditor = Spel.hasContinued &&
    (Spel.MODE == 0 || Spel.MODE == 3 || Spel.MODE == 4)
  const backgroundImage = isMenuOrEditor
    ? Spel.backgroundImages.menuAndEditor
    : Spel.backgroundImages.otherModes

  if (backgroundImage) {
    push()
      imageMode(CORNER)
      image(backgroundImage, 0, 0, width, height)
    pop()
  } else {
    background(0)
  }
}

function pressAnyKeyToContinue() {
  push()
    textAlign(CENTER,CENTER)
    textStyle(BOLD)
    fill(255)
    textSize(72*Spel.gridScale+sin(frameCount))
    text("[ESCAPE PROTOCOL]",width/2,height/2-45*Spel.gridScale)
    textSize(30*Spel.gridScale+sin(frameCount))
    text("Press any key to continue",width/2,height/2+45*Spel.gridScale)
  pop()
}

function levelSelect() {
}

function menu() {
  for (var a=0;a<3;a++) {
    let smokeParticle = new SmokeParticle(random(0,width),height-75*Spel.gridScale)
    Spel.smokeParticles.push(smokeParticle)
  }

  for (let particle of [...Spel.smokeParticles]) {
    particle.update()
  }

  for (let particle of Spel.smokeParticles) {
    particle.teken()
  }

  let xOffset = 0
  let yOffset = sin(frameCount)*10
  push()
    translate(xOffset,yOffset)
    textAlign(CENTER,CENTER)
    textStyle(BOLD)
    textSize(125*Spel.gridScale)
    text("[ESCAPE PROTOCOL]",width/2+7,250*Spel.gridScale+7)
    stroke(0,0,0)
    strokeWeight(7)
    fill(255,255,255)
    textSize(125*Spel.gridScale)
    text("[ESCAPE PROTOCOL]",width/2,250*Spel.gridScale)
  pop()
}

function drawMenuBorders() {
  let progress = Math.min((millis()-Spel.menuBorderTransitionStartedAt)/700, 1)
  let borderProgress = 1-Math.pow(1-progress, 3)
  let borderHeight = 75*Spel.gridScale
  let panelHeight = borderHeight+Math.max(0,height/2-borderHeight)*(1-borderProgress)
  push()
    fill(0,0,0)
    noStroke()
    rect(0,0,width,panelHeight)
    rect(0,height-panelHeight,width,panelHeight)
  pop()
}

function clipToGrid() {
  const context = drawingContext
  context.beginPath()
  context.rect(0, 0, Spel.gridWith * Spel.gridSize, Spel.gridHeight * Spel.gridSize)
  context.clip()
}

function drawAll() {
  let xOffset = floor(random(-Spel.shakeIntensity,Spel.shakeIntensity+1))*Spel.gridScale
  let yOffset = floor(random(-Spel.shakeIntensity,Spel.shakeIntensity+1))*Spel.gridScale
  push()
  clipToGrid()
  translate(xOffset,yOffset)

  const allObjectArrays = [Spel.fuses, ...Spel.objectArrays, Spel.elecOrbs, [Spel.entrance], Spel.lasers];
  for (const objectArray of allObjectArrays) {
    for (const obj of [...objectArray]) {
      if (obj.update) {
        obj.update()
      }
    }
  }
  for (let elec of [...Spel.elecs]) {
    elec.update()
  }
  for (let tileHighlight of [...Spel.tileHighlights]) {
    tileHighlight.update()
  }
  for (let smokeParticle of [...Spel.smokeParticles]) {
    smokeParticle.update()
  }
  for (let dustParticle of [...Spel.dustParticles]) {
    dustParticle.update()
  }

  Spel.lasers.splice(0,Spel.lasers.length)
  for (let obj of Spel.laserCannons) {
    obj.updateBeam()
  }
  if (Spel.MODE == 2) {
    Spel.plr.hazardCheck()
  }

  const showSingleLayer = (Spel.MODE == 4 || Spel.MODE == 3) && keyIsDown(32) && !Spel.activeField
  const visibleLayer = Spel.MODE == 4
    ? Spel.currentLayer
    : Spel.currentObject ? Spel.currentObject.layer : Spel.previewLayer
  if (showSingleLayer) {
    for (const objectArray of allObjectArrays) {
      for (const obj of objectArray) {
        if (obj.layer == visibleLayer) {
          obj.teken()
        }
      }
    }
  }
  else {
    for (var a=0;a<=Spel.maxLayer;a++) {
      let layer = a
      for (const objectArray of allObjectArrays) {
        for (const obj of objectArray) {
          if (obj.layer == layer) {
            obj.teken()
            if (obj.constructor == ElecOrb && Spel.bombs.length > 0) {
              Spel.bombs[0].teken()
            }
          }
        }
      }
    }
  }

  if (!showSingleLayer || visibleLayer == 1) {
    for (let sensor of Spel.sensors) {
      if (Spel.lasers.some(laser => laser.x === sensor.x && laser.y === sensor.y)) {
        image(Spel.sensorIndicatorSprites[sensor.id],sensor.x,sensor.y,Spel.gridSize,Spel.gridSize)
      }
    }
    for (let switchObj of Spel.switches) {
      push()
        imageMode(CENTER)
        image(Spel.indicatorSprites[switchObj.id],switchObj.x+Spel.gridSize/2,switchObj.y-Spel.gridSize/2,Spel.gridSize,Spel.gridSize)
      pop()
    }
    for (let door of Spel.doors) {
      let indicatorX = door.x + door.width / 2
      let indicatorY = door.y + door.height / 2
      let indicatorRotation = 0
      if (door.orientation == 'left') {
        indicatorY -= Spel.gridSize * 2
      } else if (door.orientation == 'top') {
        indicatorX += Spel.gridSize * 2
        indicatorRotation = 90
      } else if (door.orientation == 'right') {
        indicatorY += Spel.gridSize * 2
        indicatorRotation = 180
      } else if (door.orientation == 'bottom') {
        indicatorX -= Spel.gridSize * 2
        indicatorRotation = 270
      }

      push()
        imageMode(CENTER)
        translate(indicatorX,indicatorY)
        rotate(indicatorRotation)
        image(Spel.indicatorSprites[door.id],0,0,Spel.gridSize,Spel.gridSize)
      pop()
    }
  }

  pop()
  push()
    translate(xOffset,yOffset)
    if (Spel.MODE == 1 && Spel.fuses.length == 0 && Spel.fuseAttachments.length > 0) {
      let yOffset = sin(frameCount*2)*5
      push()
        imageMode(CENTER)
        translate(Spel.fuseAttachments[0].x+Spel.gridSize/2,Spel.fuseAttachments[0].y+yOffset-Spel.gridSize)
        rotate(-90)
        image(Spel.arrowPNG,0,0,Spel.gridSize,Spel.gridSize)
      pop()
    }

    if (Spel.MODE == 1 && Spel.bombs.length > 0 && !Spel.bombConnected) {
      let yOffset = sin(frameCount*2)*5
      push()
        imageMode(CENTER)
        tint(255,Spel.fuses.length == 0 && Spel.fuseAttachments.length > 0 ? 1 : 0.5)
        translate(Spel.bombs[0].x+Spel.gridSize/2,Spel.bombs[0].y+yOffset-Spel.gridSize)
        rotate(-90)
        image(Spel.grayscaleArrowPNG,0,0,Spel.gridSize,Spel.gridSize)
      pop()
    }
  pop()

  push()
  clipToGrid()
  translate(xOffset,yOffset)
  for (let dustParticle of Spel.dustParticles) {
    dustParticle.teken()
  }
  Spel.plr.teken()
  drawLevelMessage()
  pop()

  push()
    translate(xOffset,yOffset)
    for (let smokeParticle of Spel.smokeParticles) {
      smokeParticle.teken()
    }
  pop()
}

function drawLevelMessage() {
  if (Spel.level.currentLevel == 1 && Spel.MODE == 1) {
    push()
      textAlign(CENTER,CENTER)
      textStyle(BOLD)
      textSize(30*Spel.gridScale)
      stroke(5,10,15)
      strokeWeight(4*Spel.gridScale)
      if (Spel.fuses.length == 0) {
        fill(255,255,255)
      } else {
        stroke(5,10,15,0.5)
        fill(255,255,255,0.5)
      }
      text("Connect the Wire to the Bomb",Spel.gridWith*Spel.gridSize/2,Spel.gridHeight*Spel.gridSize/2-Spel.gridSize*3+sin(frameCount))
    pop()
  }
}

function gameLoop() {
  Spel.keyCooldown -= 1/Spel.targetFrameRate
  Spel.heldMoveCooldown -= 1/Spel.targetFrameRate
  if (Spel.MODE == 2 && Spel.heldMoveCooldown <= 0 && !Spel.activeField &&
      !Spel.plr.anchored && !Spel.plr.hidden) {
    let direction =
      keyIsDown(87) || keyIsDown(UP_ARROW) ? 'top' :
      keyIsDown(65) || keyIsDown(LEFT_ARROW) ? 'left' :
      keyIsDown(83) || keyIsDown(DOWN_ARROW) ? 'bottom' :
      keyIsDown(68) || keyIsDown(RIGHT_ARROW) ? 'right' : null
    if (direction) {
      movePlayer(direction)
    }
  }
  if (Spel.shakeIntensity > 0) {
    Spel.shakeIntensity -= 0.175
  } else {
    Spel.shakeIntensity = 0
  }

  push()
    translate(Spel.widthOffset,Spel.heightOffset)
    if (Spel.MODE == 1) {
      Spel.gameState.movesBeforeInterval = Spel.level.wireInterval
      tekenLoop()
    }
    if (Spel.MODE == 2) {
      playerLoop()
      drawAll()
    }
  pop()

  drawHoveredObjectHighlight()

  push();
  let gridScale = Spel.gridSize/40
  translate(0, Spel.heightOffset-5*gridScale)

  gridScale = Spel.gridSize/40*1.25
  if (Spel.MODE == 2) {
    if (Spel.moves > 0) {
    fill(255,255,255)
    }
    else {
      fill(255,0,0)
    }
    textSize(75*gridScale)
    text(Spel.moves, 10*gridScale, Spel.gridHeight*Spel.gridSize + 75*gridScale);
    textSize(40*gridScale)
    text("Moves Left", String(Spel.moves).length * 50*gridScale + 15*gridScale, Spel.gridHeight*Spel.gridSize + 75*gridScale);
  }

  if (Spel.MODE == 1) {
    if (Spel.level.wireLimit - Spel.fuses.length > 0) {
    fill(255,255,0)
    }
    else {
      fill(255,150,0)
    }
    textSize(75*gridScale)
    text(Spel.level.wireLimit - Spel.fuses.length, 10*gridScale, Spel.gridHeight*Spel.gridSize + 75*gridScale);
    textSize(40*gridScale)
    text("Wire Left", String(Spel.level.wireLimit - Spel.fuses.length).length * 50*gridScale + 15*gridScale, Spel.gridHeight*Spel.gridSize + 75*gridScale);
  }

  if (Spel.MODE == 1 || Spel.MODE == 2) {
    fill(255,255,100)
    textSize(40*gridScale)
    text(Spel.gameState.movesBeforeInterval, 15*gridScale, Spel.gridHeight*Spel.gridSize + 125*gridScale);
    textSize(30*gridScale)
    text("Moves Before Elec. Moves", String(Spel.gameState.movesBeforeInterval).length * 30*gridScale + 20*gridScale, Spel.gridHeight*Spel.gridSize + 125*gridScale);
  }

  translate(0,-(Spel.heightOffset-5*gridScale))
  drawLevelTitle(gridScale)

  if (Spel.GAMEOVER) {
    updateDeathMusicFade()
    push()
      let xOffset = floor(random(-Spel.shakeIntensity,Spel.shakeIntensity+1))*Spel.gridScale/10
      let yOffset = floor(random(-Spel.shakeIntensity,Spel.shakeIntensity+1))*Spel.gridScale/10
      translate(xOffset,yOffset+sin(frameCount)*5)
      textAlign(CENTER,CENTER)
      stroke(0,0,0)
      strokeWeight(6)
      fill(255,100,100)
      textSize(125*gridScale)
      textStyle(BOLD)
      text("You Died!",width/2,height/2-55*gridScale)
      textSize(50*gridScale)
      textStyle(NORMAL)
      text("Press [R] to Restart",width/2,height/2+15*gridScale)
      text("Press [Z] to Undo",width/2,height/2+65*gridScale)
    pop()
  }

  pop();

  if (Spel.countdowns.length > 0 && !Spel.LEVELCOMPLETE && !Spel.GAMEOVER) {
    const countdown = Spel.countdowns[Spel.countdowns.length-1]
    countdown.update()
    countdown.teken()
  }

  if (Spel.flashbangs.length > 0) {
    const flashbang = Spel.flashbangs[Spel.flashbangs.length-1]
    if (flashbang.update()) {
      flashbang.teken()
    }
  }

  if (Spel.LEVELCOMPLETE) {
    push()
      textAlign(CENTER,CENTER)
      stroke(0,0,0)
      strokeWeight(6)
      fill(255,255,255)
      textSize(75*gridScale)
      textStyle(BOLD)
      if (Spel.level.currentLevel == Spel.levels.length-1) {
        fill(255,255,255)
        text("Thanks For Playing!",width/2,height/2-Spel.gridSize/2+sin(frameCount)*5)
      } else {
        text("Level Complete!",width/2,height/2-90*gridScale+sin(frameCount)*5)
      }
    pop()
  }

  if (Spel.debug) {
    push()
      fill(255,255,255)
      textSize(20*gridScale)
      text("FPS: " + Spel.fps,width-100*gridScale,height-10*gridScale)
    pop()
  }

}

function drawLevelTitle(scale = Spel.gridSize/40*1.25) {
  push()
    fill(255,255,255)
    textSize(50*scale)
    textStyle(BOLD)
    if (Spel.level.currentLevel == 0) {
      text(Spel.level.name,10*scale,55*scale)
    } else {
      text(Spel.level.currentLevel + " - " + Spel.level.name,10*scale,55*scale)
    }
  pop()
}

function playerLoop() {

  if (!(Spel.LEVELCOMPLETE || Spel.GAMEOVER)) {
    if (Spel.moves == 0) {
      Spel.plr.anchored = true
      explode()
    }
    else {
      Spel.plr.anchored = false
    }
    Spel.plr.beweeg()
  } else if (Spel.LEVELCOMPLETE) {
    Spel.plr.anchored = true
    Spel.plr.winAnimation()
  } else {
    Spel.plr.anchored = true
    Spel.plr.beweeg()
    if (Spel.moves == 0) {
      explode()
    }
  }
}

function updateBombConnected() {
  Spel.bombConnected = Spel.fuses.length > 0 && Spel.bombs.length > 0 &&
    Spel.fuses[Spel.fuses.length-1].x == Spel.bombs[0].x && Spel.fuses[Spel.fuses.length-1].y == Spel.bombs[0].y
}

function tekenLoop() {
  Spel.plr.hidden = true
  Spel.plr.anchored = true

  const cellX = snapToGrid(mouseX-Spel.widthOffset)
  const cellY = snapToGrid(mouseY-Spel.heightOffset)
  const leftPressed = mouseIsPressed === true && mouseButton === LEFT

  updateBombConnected()
  if (outOfBounds(cellX,cellY)) {
    return drawAll()
  }

  if (!Spel.fuse) {
    Spel.fuse = new Fuse
  }

  Spel.fuse.x = cellX
  Spel.fuse.y = cellY

  Spel.fuse = updateFusePlacement(Spel.fuse,cellX,cellY,leftPressed)

  updateBombConnected()

  drawAll()

  if (mouseIsPressed === true && mouseButton === LEFT) { 
    fill(255,255,255,0.25)
    ellipse(mouseX-Spel.widthOffset,mouseY-Spel.heightOffset,Spel.gridSize)
  }
  else if (Spel.fuses.length > 0 && Spel.fuses[Spel.fuses.length-1].x == cellX && Spel.fuses[Spel.fuses.length-1].y == cellY) {
    fill(255,255,255,0.25)
    ellipse(cellX+Spel.gridSize/2,cellY+Spel.gridSize/2,Spel.gridSize)
  }
  else if (Spel.fuses.length == 0 && Spel.fuseAttachments[0] && Spel.fuseAttachments[0].x == cellX && Spel.fuseAttachments[0].y == cellY) {
    fill(255,255,255,0.25)
    ellipse(cellX+Spel.gridSize/2,cellY+Spel.gridSize/2,Spel.gridSize)
  }
}

function buildLoop() {
  Spel.plr.anchored = true
  Spel.plr.hidden = true

  const cellX = snapToGrid(mouseX-Spel.widthOffset)
  const cellY = snapToGrid(mouseY-Spel.heightOffset)

  if (!Spel.selectedObject) {
    Spel.selectedObject = Spel.objects[0]
  }
  if (!Spel.currentObject || Spel.currentObject.constructor.name !== Spel.selectedObject.name) {
    Spel.currentObject = new Spel.selectedObject()
  }

  Spel.currentObject.x = cellX
  Spel.currentObject.y = cellY
  if (Spel.currentObject.orientation) {
    Spel.currentObject.orientation = Spel.buildOrientation
  }
  if (Spel.currentObject.id !== undefined) {
    Spel.currentObject.id = Spel.buildId
  }
  if (Spel.currentObject.normallyActive !== undefined) {
    Spel.currentObject.normallyActive = Spel.buildNormallyActive
  }

  if (Spel.selectedObject == Door) {
    if (Spel.currentObject.orientation == 'left' || Spel.currentObject.orientation == 'right') {
      Spel.currentObject.width = Spel.gridSize
      Spel.currentObject.height = Spel.gridSize*3
    } else {
      Spel.currentObject.width = Spel.gridSize*3
      Spel.currentObject.height = Spel.gridSize
    }
  }

  Spel.previewLayer = Spel.currentObject.layer

  const hasSinglePlacementLimit = Spel.selectedObject == Bomb || Spel.selectedObject == FuseAttachment || Spel.selectedObject == Exit
  if (!validPosition(Spel.currentObject)) {
    if (mouseIsPressed === true && mouseButton === LEFT && !hasFloorUnder(Spel.currentObject)) {
      showPlacementHint("Place blocks only on floor tiles.")
    }
    return drawAll()
  }

  if (Spel.selectedObject == Exit && Spel.currentObject.x !== Spel.gridSize*(Spel.gridWith-1)) {
    if (mouseIsPressed === true && mouseButton === LEFT) {
      showPlacementHint("Exit can only be placed in the right column.")
    }
    Spel.currentObject.getArray().push(Spel.currentObject)
    drawAll()
    Spel.currentObject.getArray().splice(Spel.currentObject.getArray().indexOf(Spel.currentObject),1)
    return
  }

  if (Spel.selectedObject == FuseAttachment && !Spel.currentObject.hasWallBehind()) {
    if (mouseIsPressed === true && mouseButton === LEFT) {
      showPlacementHint("Place the FuseAttachment against a wall, facing away from it.")
    }
    Spel.currentObject.getArray().push(Spel.currentObject)
    drawAll()
    Spel.currentObject.getArray().splice(Spel.currentObject.getArray().indexOf(Spel.currentObject),1)
    return
  }

  if (mouseIsPressed === true && mouseButton === LEFT &&
      hasSinglePlacementLimit && Spel.currentObject.getArray().length > 0) {
    showPlacementHint("Only one " + Spel.selectedObject.name + " can be placed.")
    Spel.currentObject.getArray().push(Spel.currentObject)
    drawAll()
    Spel.currentObject.getArray().splice(Spel.currentObject.getArray().indexOf(Spel.currentObject),1)
    return
  }

  if (mouseIsPressed === true && mouseButton === LEFT) {
    if (Spel.selectedObject == Bomb || Spel.selectedObject == FuseAttachment || Spel.selectedObject == Exit) {
      if (Spel.currentObject.getArray().length == 0) {
        Spel.currentObject.getArray().push(Spel.currentObject)
        Spel.currentObject = null
      }
    } else {
      Spel.currentObject.getArray().push(Spel.currentObject)
      Spel.currentObject = null
    }
  }

  if (Spel.currentObject) {
    Spel.currentObject.getArray().push(Spel.currentObject)
  }
  drawAll()
  if (Spel.currentObject) {
    Spel.currentObject.getArray().splice(Spel.currentObject.getArray().indexOf(Spel.currentObject),1)
  }

  if (!Spel.currentObject) {
    Spel.currentObject = new Spel.selectedObject()
  }
}

function deleteLoop() {
  Spel.plr.anchored = true
  Spel.plr.hidden = true

  const cellX = snapToGrid(mouseX-Spel.widthOffset)
  const cellY = snapToGrid(mouseY-Spel.heightOffset)

  if (!mouseIsPressed || mouseButton !== LEFT || outOfBounds(cellX,cellY)) {
    return
  }

  for (const objectArray of Spel.objectArrays) {
    for (let a=0; a < objectArray.length; a++) {
      const object = objectArray[a]
      if (object.layer == Spel.currentLayer && objectOverlapsCell(object,cellX,cellY)) {
        if (isEntranceFloorTile(object)) {
          return
        }
        if (object instanceof Tile) {
          for (const objects of Spel.objectArrays) {
            for (let index = objects.length - 1; index >= 0; index--) {
              const aboveTile = objects[index]
              if (aboveTile.layer > object.layer && objectOverlapsCell(aboveTile, object.x, object.y)) {
                objects.splice(index, 1)
              }
            }
          }
          for (let index = Spel.tileHighlights.length - 1; index >= 0; index--) {
            if (Spel.tileHighlights[index].parent === object) {
              Spel.tileHighlights.splice(index, 1)
            }
          }
        }
        objectArray.splice(a, 1)
        return
      }
    }
  }
}

function objectOverlapsCell(obj, cellX, cellY) {
  let objHeight = obj.height ?? Spel.gridSize
  let objWidth = obj.width ?? Spel.gridSize
  for (let a = 0; a < objHeight / Spel.gridSize; a++) {
    let objectY
    if (obj.targetY !== undefined) {
      objectY = obj.targetY + a*Spel.gridSize;
    } else {
      objectY = obj.y + a*Spel.gridSize;
    }

    for (let b = 0; b < objWidth / Spel.gridSize; b++) {
      let objectX
      if (obj.targetX !== undefined) {
        objectX = obj.targetX + b*Spel.gridSize;
      } else {
        objectX = obj.x + b*Spel.gridSize;
      }

      if (objectX == cellX && objectY == cellY) {
        return true;
      }
    }
  }

  return false;
}

function isEntranceFloorTile(object) {
  return object instanceof Tile && objectOverlapsCell(Spel.entrance, object.x, object.y)
}

function drawHoveredObjectHighlight() {
  Spel.selectedDeleteObject = null

  const cellX = snapToGrid(mouseX-Spel.widthOffset)
  const cellY = snapToGrid(mouseY-Spel.heightOffset)
  if (outOfBounds(cellX,cellY)) {
    return
  }

  if (Spel.MODE == 4) {

    for (const objectArray of Spel.objectArrays) {
      for (const object of objectArray) {
        if (object.layer == Spel.currentLayer &&
            objectOverlapsCell(object,cellX,cellY) &&
            !isEntranceFloorTile(object)) {
          Spel.selectedDeleteObject = object
          push()
          noFill()
          stroke(255, 75, 100)
          strokeWeight(3*Spel.gridScale)
          rect(object.x+Spel.widthOffset + 1.5*Spel.gridScale, object.y+Spel.heightOffset + 1.5*Spel.gridScale, object.width - 3*Spel.gridScale, object.height - 3*Spel.gridScale)
          pop()
        }
      }
    }
  }

  if (Spel.MODE == 3) {
    if (!Spel.currentObject) {
      return
    }

    if (Spel.currentObject.x === cellX && Spel.currentObject.y === cellY && validPosition(Spel.currentObject)) {
      push()
      noFill()
      stroke(0, 150, 255)
      strokeWeight(3*Spel.gridScale)
      rect(Spel.currentObject.x+Spel.widthOffset + 1.5*Spel.gridScale, Spel.currentObject.y+Spel.heightOffset + 1.5*Spel.gridScale, Spel.currentObject.width - 3*Spel.gridScale, Spel.currentObject.height - 3*Spel.gridScale)
      pop()
      return
    }
  }

}

function loadLevel(lvl) {

  const json = Spel.levels[lvl]
  if (!json) {
    return console.warn("failed to load level " + lvl + " :(")
  }

  Spel.level.currentLevel = lvl
  applyLevelData(json)

  SetMode(1)
}

function snapToGrid(value) {
  const snappedValue = floor(value / Spel.gridSize) * Spel.gridSize
  return snappedValue
}

function outOfBounds(x,y) {
  if (x >= (Spel.gridSize*Spel.gridWith) || x <= -Spel.gridSize || y >= (Spel.gridSize*Spel.gridHeight) || y <= -Spel.gridSize) {
    return true
  }
  else {
    return false
  }
}

function validPosition(obj,objArrays,collisionChecks) {

  for (let a = 0; a < obj.height / Spel.gridSize; a++) {
    const objY = obj.y + a * Spel.gridSize;
    for (let b = 0; b < obj.width / Spel.gridSize; b++) {
      const objX = obj.x + b * Spel.gridSize;

      if (outOfBounds(objX,objY)) {
        return false
      }
    }
  }

  if (!hasFloorUnder(obj)) {
    return false
  }

  let allObjectArrays = [...Spel.objectArrays, [Spel.entrance]]
  if (objArrays) {
    allObjectArrays = objArrays
  }
  for (const objectArray of allObjectArrays) {
    for (const otherObj of objectArray) {

      if (otherObj.layer !== obj.layer && obj.layer !== 1) {
        continue
      } else if (obj.layer == 1 && otherObj.layer == 0) {
        continue
      }
      if (collisionChecks && !otherObj.canCollide) {
        continue
      }

      if (obj.x < otherObj.x + otherObj.width &&
          obj.x + obj.width > otherObj.x &&
          obj.y < otherObj.y + otherObj.height &&
          obj.y + obj.height > otherObj.y) {
        return false
      }
    }
  }

  return true;
}

function hasFloorUnder(obj) {
  if (!(obj instanceof Block) || obj instanceof Tile) {
    return true
  }

  for (let row = 0; row < obj.height / Spel.gridSize; row++) {
    for (let column = 0; column < obj.width / Spel.gridSize; column++) {
      const cellX = obj.x + column * Spel.gridSize
      const cellY = obj.y + row * Spel.gridSize
      if (!Spel.tiles.some(tile =>
        !tile.hidden && tile.x === cellX && tile.y === cellY
      )) {
        return false
      }
    }
  }

  return true
}

function saveGameState() {
  Spel.gameStates.push({
    activeIds: [...Spel.gameState.activeIds],
    movesBeforeInterval: Spel.gameState.movesBeforeInterval,
    playerPos: {x: Spel.plr.targetX, y: Spel.plr.targetY},
    playerFacing: Spel.plr.facing,
    fuseStates: Spel.fuses.map(fuse => ({electrified: fuse.electrified})),
    fuseAttachmentStates: Spel.fuseAttachments.map(fuse => ({electrified: fuse.electrified})),
    bombStates: Spel.bombs.map(bomb => ({spriteIndex: bomb.spriteIndex})),
    buttonStates: Spel.buttons.map(button => ({pressed: button.pressed})),
    elecOrbStates: Spel.elecOrbs.map(orb => ({
      currentFuseIndex: Spel.fuses.indexOf(orb.currentFuse),
      targetX: orb.targetX,
      targetY: orb.targetY,
    })),
    moves: Spel.moves,
  })
}

function tick() {
  if (Spel.moves <= 0 || Spel.fuses.length == 0) {
    return
  }

  Spel.gameState.movesBeforeInterval--
  if (Spel.gameState.movesBeforeInterval == 0) {
    Spel.elecOrbs[0].nextFuse()
    Spel.lasers.splice(0,Spel.lasers.length)
    for (let obj of Spel.laserCannons) {
      obj.updateBeam()
    }
    Spel.gameState.movesBeforeInterval = Spel.level.wireInterval
  }

  Spel.moves--

  saveGameState()

  if (Spel.moves > 0 && Spel.moves <= 5) {
    let countdown = new Countdown(Spel.moves)
    Spel.countdowns.push(countdown)
    playSoundEffect("countdown" + Spel.moves)
  }
}

function explode() {
  if (!Spel.explosionSoundPlayed) {
    playSoundEffect("explosion")
    Spel.explosionSoundPlayed = true
  }

  if (Spel.bombs[0].spriteIndex == Spel.dynamiteSprites.length-1) {
    if (Spel.explosionTick % 3 == 0) {
      let particle = new SmokeParticle(Spel.bombs[0].x,Spel.bombs[0].y)
      Spel.smokeParticles.push(particle)
    }
    Spel.explosionTick++
    return false
  }

  if (Spel.explosionTick % 6 == 0) {
    if (Spel.bombs[0].spriteIndex == Spel.dynamiteSprites.length-2) {
      Spel.bombs[0].spriteIndex++
      Spel.explosionTick = 0
      Spel.elecOrbs.splice(0,Spel.elecOrbs.length)
      let flashbang = new Flashbang()
      Spel.flashbangs.push(flashbang)
      Spel.shakeIntensity = 30
      if (!Spel.LEVELCOMPLETE) {
        Spel.GAMEOVER = true
      } else {
        Spel.plr.hidden = true
      }
      return true
    }
    Spel.bombs[0].spriteIndex++
  }
  Spel.explosionTick++
  return false
}

function SetMode(mode) {
  Spel.activeField = null
  if (Spel.LEVELEDITOR && (mode === 0 || mode === "LEVELSELECT")) {
    closeEditor()
  }

  stopSoundEffects()
  Spel.shakeIntensity = 0
  Spel.explosionSoundPlayed = false
  Spel.flashbangs.splice(0,Spel.flashbangs.length)
  Spel.countdowns.splice(0,Spel.countdowns.length)
  Spel.smokeParticles.splice(0,Spel.smokeParticles.length)
  Spel.dustParticles.splice(0,Spel.dustParticles.length)
  Spel.elecOrbs.splice(0,Spel.elecOrbs.length)
  Spel.elecs.splice(0,Spel.elecs.length)
  Spel.tileHighlights.splice(0,Spel.tileHighlights.length)
  for (let obj of Spel.sensors) {
    obj.activated = false
  }
  Spel.bombConnected = false
  Spel.LEVELCOMPLETE = false
  Spel.GAMEOVER = false
  Spel.gameState.activeIds = []
  Spel.plr.hidden = true
  Spel.plr.anchored = true
  for (let fuse of Spel.fuses) {
    fuse.electrified = false
  }
  for (let bomb of Spel.bombs) {
    bomb.spriteIndex = 0
  }
  for (let button of Spel.buttons) {
    button.pressed = false
  }


  if (mode == 2) {
    let elecOrb = new ElecOrb(Spel.fuseAttachments[0].x,Spel.fuseAttachments[0].y)
    Spel.elecOrbs.push(elecOrb)
    Spel.explosionTick = 0
    Spel.gameState.movesBeforeInterval = Spel.level.wireInterval
    Spel.moves = Spel.fuses.length*Spel.level.wireInterval
    Spel.plr.spawn()
    Spel.gameStates.splice(0,Spel.gameStates.length)
    saveGameState()
  }
  if (mode == 0) {
    for (let a=0;a<2.5*Spel.targetFrameRate;a++) {
      for (let b=0;b<3;b++) {
      let smokeParticle = new SmokeParticle(random(0,width),height-75*Spel.gridScale)
      Spel.smokeParticles.push(smokeParticle)
      }
      for (let obj of Spel.smokeParticles) {
        obj.update()
      }
    }
  }
  Spel.MODE = mode
  switchBackgroundMusic(mode)

  draw()
}

function changeOrientation(value) {
  if (value == "top") {
    value = "right"
  } else if (value == "right") {
    value = "bottom"
  } else if (value == "bottom") {
    value = "left"
  } else if (value == "left") {
    value = "top"
  }
  return value
}

function undo() {
  if (Spel.MODE !== 2 || Spel.gameStates.length < 2) {
    return
  }
  const wasGameOver = Spel.GAMEOVER
  const undoFromX = Spel.plr.targetX
  const undoFromY = Spel.plr.targetY
  stopSoundEffects()
  Spel.shakeIntensity = 0
  Spel.explosionSoundPlayed = false
  Spel.flashbangs.splice(0,Spel.flashbangs.length)
  Spel.countdowns.splice(0,Spel.countdowns.length)
  Spel.smokeParticles.splice(0,Spel.smokeParticles.length)
  Spel.plr.hidden = false
  Spel.plr.winAnimationTick = 0
  Spel.plr.falling = false
  Spel.plr.fallStartedAt = null
  Spel.gameStates.pop()
  const previousState = Spel.gameStates[Spel.gameStates.length-1]
  const interactionStateChanged = Spel.buttons.some((button, index) =>
    button.pressed !== previousState.buttonStates[index].pressed
  ) || Spel.switches.some(obj =>
    Spel.gameState.activeIds.includes(obj.id) !== previousState.activeIds.includes(obj.id)
  )
  Spel.gameState.activeIds = [...previousState.activeIds]
  Spel.gameState.movesBeforeInterval = previousState.movesBeforeInterval
  previousState.fuseStates.forEach((state, index) => {
    Spel.fuses[index].electrified = state.electrified
  })
  previousState.fuseAttachmentStates.forEach((state, index) => {
    Spel.fuseAttachments[index].electrified = state.electrified
  })
  previousState.bombStates.forEach((state, index) => {
    Spel.bombs[index].spriteIndex = state.spriteIndex
  })
  previousState.buttonStates.forEach((state, index) => {
    Spel.buttons[index].pressed = state.pressed
  })
  if (interactionStateChanged) {
    playSoundEffect("click")
  }
  previousState.elecOrbStates.forEach((state, index) => {
    let orb = Spel.elecOrbs[index]
    if (!orb) {
      orb = new ElecOrb(Spel.bombs[0].x,Spel.bombs[0].y)
      Spel.elecOrbs.push(orb)
    }
    orb.currentFuse = state.currentFuseIndex < 0 ? undefined : Spel.fuses[state.currentFuseIndex]
    orb.targetX = state.targetX
    orb.targetY = state.targetY
    if (Spel.LEVELCOMPLETE) {
      orb.x = orb.targetX
      orb.y = orb.targetY
    }
  })
  Spel.elecs.splice(0,Spel.elecs.length)
  let fuse = Spel.fuses[Spel.fuses.indexOf(Spel.elecOrbs[0].currentFuse)]
  if (fuse) {
    fuse.electrified = true
  }
  for (let fuse of [...Spel.fuseAttachments,...Spel.fuses]) {
    if (fuse.electrified) {
      fuse.findShape()
      Spel.elecs.push(new Electricity(fuse,fuse.shape))
    }
  }
  Spel.lasers.splice(0,Spel.lasers.length)
  for (let laserCannon of Spel.laserCannons) {
    laserCannon.updateBeam()
  }
  Spel.moves = previousState.moves
  Spel.plr.previousX = previousState.playerPos.x
  Spel.plr.previousY = previousState.playerPos.y
  Spel.plr.targetX = previousState.playerPos.x
  Spel.plr.targetY = previousState.playerPos.y
  Spel.plr.dustTargetX = undoFromX
  Spel.plr.dustTargetY = undoFromY
  Spel.plr.facing = previousState.playerFacing
  if (Spel.gameStates.length == 1) {
    Spel.plr.hasMovedOrWaited = false
  }
  for (let door of Spel.doors) {
    door.updateState()
  }

  Spel.LEVELCOMPLETE = false
  Spel.GAMEOVER = false
  if (wasGameOver) {
    fadeMusicBackIn()
  }
  playSoundEffect("step")
  playSoundEffect("undo")
}

function keyPressed(event) {
  // note to self: deze zorgen ervoor dat de website niet scrollt
  if (key === ' ' || key === 'Tab' || key === 'Backspace' || keyCode == '37' || keyCode == '38' || keyCode == '39' || keyCode == '40') {
    event.preventDefault();
  }
  if (!Spel.hasContinued) {
    startMusic()
    return
  }
  if (!Spel.plr) {
    return
  }

  if (Spel.activeField) {
    Spel.activeField.type(key)
    return
  }

  if (Spel.MODE == 3 || Spel.MODE == 4) {
    editorKeyPressed()
    return
  }

  if (Spel.playtesting && (key == 'v' || key == 'b')) {
    stopPlaytest(key == 'v' ? 3 : 4)
    return
  }

  if (Spel.MODE == 2 && event.repeat &&
      (['w', 'a', 's', 'd'].includes(key) || (keyCode >= 37 && keyCode <= 40))) {
    return
  }

  if (key == 'Enter' && Spel.bombConnected && Spel.MODE == 1) {
    SetMode(2)
  }
  if (key == 'r' && Spel.MODE == 2) {
    SetMode(1)
  }

  if (key == 'z' && Spel.MODE == 2) {
    if (Spel.keyCooldown > 0) {
      return
    }
    Spel.keyCooldown = Spel.keyBaseCooldown
    undo()
    return
  }

  if (Spel.keyCooldown > 0 || Spel.plr.anchored || Spel.plr.hidden) {
    return
  }

    Spel.keyCooldown = Spel.keyBaseCooldown
    if (event.code == 'Space' && Spel.MODE == 2) {
      tick()
      Spel.plr.hasMovedOrWaited = true
    }
    if (key == 'e') {
      Spel.plr.interact()
    }
    if (key == 'w' || keyCode == '38') {
      movePlayer('top')
    }
    if (key == 'a' || keyCode == '37') {
      movePlayer('left')
    }
    if (key == 's' || keyCode == '40') {
      movePlayer('bottom')
    }
    if (key == 'd' || keyCode == '39') {
      movePlayer('right')
    }

}

function movePlayer(direction) {
  Spel.heldMoveCooldown = Spel.keyRepeatInterval
  Spel.plr.facing = direction
  if (direction == 'top') {
    Spel.plr.targetY -= Spel.gridSize
  } else if (direction == 'left') {
    Spel.plr.targetX -= Spel.gridSize
  } else if (direction == 'bottom') {
    Spel.plr.targetY += Spel.gridSize
  } else if (direction == 'right') {
    Spel.plr.targetX += Spel.gridSize
  }
}

// ============================================================
//  LEVEL EDITOR -- Gegenereerd door Copilot en nog verder aangepast door mij
//  "Create a fletched out level editor using my current level editor and let players load in, edit and save their levels."
// ============================================================

class EditorButton extends TextButton {
  constructor(x,y,w,h,label,onClick,visibleCheck) {
    super(x+w/2,y+h/2,w,h)
    this.label = label
    this.onClick = onClick
    this.visibleCheck = visibleCheck ?? (() => { return Spel.MODE == 3 || Spel.MODE == 4 })
  }

  isVisible() {
    return this.visibleCheck()
  }

  update() {
    this.hidden = !this.isVisible()
    super.update()
  }

  teken() {
    if (this.hidden) return

    push()
      stroke(110,100,135)
      strokeWeight(2)
      if (this.spriteIndex == 0) {
        fill(57,52,72)
      } else {
        fill(85,76,108)
      }
      rect(this.x,this.y,this.width,this.height)
      noStroke()
      fill(255)
      textAlign(CENTER,CENTER)
      textStyle(BOLD)
      textSize(14)
      text(this.label,this.x+this.width/2,this.y+this.height/2)
    pop()
  }

  action() {
    this.onClick()
  }
}

class TextField extends EditorButton {
  constructor(x,y,w,title,maxLength,allowed,getValue,setValue) {
    super(x,y,w,30,"",null)
    this.title = title
    this.maxLength = maxLength
    this.allowed = allowed
    this.getValue = getValue
    this.setValue = setValue
    this.typed = ""
    this.oldValue = ""
    this.valid = true
  }

  action() {
    Spel.activeField = this
    this.typed = String(this.getValue())
    this.oldValue = this.typed
    this.valid = true
  }

  finish() {
    if (!this.valid) {
      this.setValue(this.oldValue)
    }
    Spel.activeField = null
  }

  type(pressedKey) {
    if (pressedKey == "Enter" || pressedKey == "Escape") {
      this.finish()
      return
    }

    if (pressedKey == "Backspace") {
      this.typed = this.typed.slice(0,-1)
    } else if (pressedKey.length == 1 && this.allowed.test(pressedKey) && this.typed.length < this.maxLength) {
      this.typed += pressedKey
    } else {
      return
    }

    this.valid = this.setValue(this.typed)
  }

  teken() {
    if (this.hidden) return

    const active = Spel.activeField == this
    let value = String(this.getValue())
    if (active) {
      value = this.typed
      if (frameCount % 60 < 30) {
        value += "_"
      }
    }

    push()
      strokeWeight(2)
      if (active && !this.valid) {
        stroke(255,75,100)
      } else if (active) {
        stroke(150,185,255)
      } else {
        stroke(110,100,135)
      }
      fill(5,10,15)
      rect(this.x,this.y,this.width,this.height)
      noStroke()
      textAlign(LEFT,CENTER)
      textStyle(BOLD)
      textSize(14)
      fill(160,150,185)
      text(this.title,this.x+8,this.y+this.height/2)
      const titleWidth = textWidth(this.title + " ")
      fill(255)
      text(value,this.x+8+titleWidth,this.y+this.height/2)
    pop()
  }
}

class PlaytestBackButton extends EditorButton {
  isVisible() {
    return Spel.playtesting
  }
}

function getLevelClasses() {
  return Object.fromEntries(Spel.objects.map(objectClass => [objectClass.name, objectClass]))
}

function applyLevelData(data) {
  for (let objectArray of Spel.objectArrays) {
    objectArray.splice(0,objectArray.length)
  }
  Spel.fuses.splice(0,Spel.fuses.length)
  Spel.lasers.splice(0,Spel.lasers.length)
  Spel.fuse = undefined
  Spel.currentObject = null

  Spel.level.name = "Untitled"
  Spel.level.wireLimit = 99
  Spel.level.wireInterval = 2

  const classes = getLevelClasses()

  for (const entry of Object.values(data)) {
    if (entry.limit) {
      Spel.level.wireLimit = entry.limit
    }
    if (entry.interval) {
      Spel.level.wireInterval = entry.interval
    }
    if (entry.name) {
      Spel.level.name = entry.name
    }
    if (!entry.class || entry.gridX == null || entry.gridY == null) {
      continue
    }

    const object = new classes[entry.class](entry.gridX*Spel.gridSize,entry.gridY*Spel.gridSize)
    for (const property of ['orientation', 'id', 'normallyActive']) {
      if (entry[property] != null) {
        object[property] = entry[property]
      }
    }

    object.getArray().push(object)
  }

  Spel.gameState.activeIds = []
  for (const door of Spel.doors) {
    door.initializeState()
  }
}

function editorKeyPressed() {
  if (key == 'v') return setEditorTool(3)
  if (key == 'b') return setEditorTool(4)
  if (key == 'q') return startPlaytest()
  if (key == 'Delete') return newLevel()
  if (key == 'Tab') {
    return nextTooltip()
  }

  const up = key == 'w' || keyCode == '38'
  const down = key == 's' || keyCode == '40'

  if (Spel.MODE == 4) {
    if (up && Spel.currentLayer < Spel.maxLayer) Spel.currentLayer++
    if (down && Spel.currentLayer > 0) Spel.currentLayer--
    return
  }

  if (key == 'd' || keyCode == '39') cycleSelectedObject(1)
  if (key == 'a' || keyCode == '37') cycleSelectedObject(-1)

  if (!Spel.currentObject) return

  if (Spel.currentObject.id !== undefined) {
    if (up && Spel.buildId < 6) Spel.buildId++
    if (down && Spel.buildId > 0) Spel.buildId--
  }
  if (key == 'r' && Spel.currentObject.orientation) {
    Spel.buildOrientation = changeOrientation(Spel.buildOrientation)
  }
  if (key == 'n' && Spel.currentObject.normallyActive !== undefined) {
    Spel.buildNormallyActive = !Spel.buildNormallyActive
  }
}

function setupEditor() {
  const top = Spel.heightOffset + Spel.gridHeight*Spel.gridSize
  const row1 = top + 10
  const row2 = top + 50

  Spel.importFileInput = createFileInput(importLevel)
  Spel.importFileInput.elt.accept = ".json,application/json"
  Spel.importFileInput.hide()

  Spel.textButtons.push(
    new EditorButton(10,row1,100,30,"Build [V]",() => setEditorTool(3)),
    new EditorButton(118,row1,110,30,"Delete [B]",() => setEditorTool(4)),
    new EditorButton(250,row1,30,30,"<",() => { cycleSelectedObject(-1) },() => { return Spel.MODE == 3 }),
    new EditorButton(440,row1,30,30,">",() => { cycleSelectedObject(1) },() => { return Spel.MODE == 3 }),
    new EditorButton(width-438,row1,90,30,"New",newLevel),
    new EditorButton(width-340,row1,90,30,"Import",openLevelImportDialog),
    new EditorButton(width-242,row1,90,30,"Export",exportLevel),
    new EditorButton(width-144,row1,134,30,"Playtest [Q]",startPlaytest),

    new TextField(10,row2,350,"Name:",28,/./,
      () => Spel.level.name,
      typed => {
        Spel.level.name = typed || "Untitled"
        return true
      }),
    new TextField(370,row2,170,"Wire limit:",3,/[0-9]/,
      () => Spel.level.wireLimit,
      typed => {
        if (Number(typed) < 1) return false
        Spel.level.wireLimit = Number(typed)
        return true
      }),
    new TextField(550,row2,170,"Interval:",3,/[0-9]/,
      () => Spel.level.wireInterval,
      typed => {
        if (Number(typed) < 1) return false
        Spel.level.wireInterval = Number(typed)
        return true
      }),

    new PlaytestBackButton(width-390,24,170,32,"Back to editor [V]",() => stopPlaytest(3))
  )

  Spel.canvas.drop(importLevel)
}

function openLevelImportDialog() {
  if (!Spel.importFileInput) {
    throw new Error("Level import file input has not been initialized.")
  }

  Spel.importFileInput.elt.value = ""
  Spel.importFileInput.elt.click()
}

function editorLoop() {
  if (mouseIsPressed && Spel.activeField) {
    Spel.activeField.hoverCheck()
    if (!Spel.activeField.hovering) {
      Spel.activeField.finish()
    }
  }

  push()
    translate(Spel.widthOffset,Spel.heightOffset)
    if (Spel.MODE == 3) {
      buildLoop()
    } else {
      deleteLoop()
      drawAll()
    }
  pop()

  drawHoveredObjectHighlight()
  drawLevelTitle()
  drawEditorText()
  drawPlacementHint()
}

function setEditorMessage(message, duration = 4000) {
  Spel.editorMessage = message
  Spel.editorMessageSetAt = millis()
  Spel.editorMessageDuration = duration
}

function getEditorMessage() {
  const now = millis()

  if (Spel.editorMessage && now - Spel.editorMessageSetAt < Spel.editorMessageDuration) {
    return Spel.editorMessage
  }
  Spel.editorMessage = ""

  Spel.tooltipShownAt = max(Spel.tooltipShownAt, Spel.editorMessageSetAt + Spel.editorMessageDuration)

  const steps = floor((now - Spel.tooltipShownAt) / Spel.tooltipInterval)
  if (steps > 0) {
    Spel.tooltipIndex = (Spel.tooltipIndex + steps) % Spel.editorTooltips.length
    Spel.tooltipShownAt += steps * Spel.tooltipInterval
  }

  return Spel.editorTooltips[Spel.tooltipIndex]
}

function showPlacementHint(message) {
  Spel.placementHint = message
  Spel.placementHintSetAt = millis()
}

function drawPlacementHint() {
  if (!Spel.placementHint || millis() - Spel.placementHintSetAt >= Spel.placementHintDuration) {
    Spel.placementHint = ""
    return
  }

  push()
    textAlign(CENTER,CENTER)
    textSize(14)
    const padding = 8
    const boxWidth = textWidth(Spel.placementHint) + padding*2
    const boxHeight = 24
    const x = constrain(mouseX,boxWidth/2+4,width-boxWidth/2-4)
    const y = max(boxHeight/2+4,mouseY-boxHeight)
    noStroke()
    fill(0,0,0,200)
    rect(x-boxWidth/2,y-boxHeight/2,boxWidth,boxHeight,4)
    fill(255)
    text(Spel.placementHint,x,y)
  pop()
}

function nextTooltip() {
  Spel.editorMessage = ""
  Spel.tooltipIndex = (Spel.tooltipIndex + 1) % Spel.editorTooltips.length
  Spel.tooltipShownAt = millis()
}

function drawEditorText() {
  const top = Spel.heightOffset + Spel.gridHeight*Spel.gridSize
  const editorMessage = getEditorMessage()
  const isEditorMessage = Boolean(Spel.editorMessage)
  let info = ""

  if (Spel.MODE == 4) {
    info = "Delete mode: layer " + Spel.currentLayer + " [UP/DOWN]"
  } else if (Spel.currentObject) {
    info = "Build mode: object [LEFT/RIGHT]  layer " + Spel.currentObject.layer
    if (Spel.currentObject.orientation) {
      info += "  " + Spel.currentObject.orientation + " [R]"
    }
    if (Spel.currentObject.id !== undefined) {
      info += "  id " + Spel.currentObject.id + " [UP/DOWN]"
    }
    if (Spel.currentObject.normallyActive !== undefined) {
      info += "  normallyActive " + Spel.currentObject.normallyActive + " [N]"
    }
  }

  push()
    textStyle(BOLD)
    textSize(16)
    textAlign(CENTER,CENTER)
    fill(255)
    if (Spel.MODE == 3 && Spel.selectedObject) {
      text(Spel.selectedObject.name,360,top+25)
    } else if (Spel.MODE == 4 && Spel.selectedDeleteObject) {
      fill(255,100,125)
      text(Spel.selectedDeleteObject.constructor.name,340,top+25)
    }
    textSize(14)
    textAlign(LEFT,CENTER)
    if (Spel.MODE == 4) {
      fill(255,100,125)
    } else {
      fill(100,150,255)
    }
    text(info,10,top+105)
    if (isEditorMessage) {
      fill(255,100,125)
    } else {
      fill(155,230,155)
    }
    text(editorMessage,10,top+133)
  pop()
}

function openEditor(levelData, mode = 3) {
  Spel.LEVELEDITOR = true
  Spel.playtesting = false
  Spel.level.currentLevel = 0
  Spel.editorMessage = ""

  if (levelData) {
    Spel.editorSave = levelData
  }

  applyLevelData(Spel.editorSave || Spel.levels[0])
  SetMode(mode)
}

function closeEditor() {
  if (!Spel.playtesting) {
    Spel.editorSave = serializeLevel()
  }
  Spel.playtesting = false
  Spel.activeField = null
  Spel.LEVELEDITOR = false
}

function setEditorTool(mode) {
  Spel.confirmNewUntil = 0
  SetMode(mode)
}

function startPlaytest() {
  if (Spel.fuseAttachments.length == 0 || Spel.bombs.length == 0 || Spel.exits.length == 0) {
    setEditorMessage("Place an Exit, FuseAttachment and Bomb before playtesting!")
    return
  }

  Spel.activeField = null
  Spel.editorSave = serializeLevel()
  Spel.playtesting = true
  applyLevelData(Spel.editorSave)
  SetMode(1)
}

function stopPlaytest(mode) {
  Spel.playtesting = false
  applyLevelData(Spel.editorSave)
  SetMode(mode)
}

function cycleSelectedObject(step) {
  const index = Spel.objects.indexOf(Spel.selectedObject)
  Spel.selectedObject = Spel.objects[(index+step+Spel.objects.length) % Spel.objects.length]
}

function newLevel() {
  if (millis() > Spel.confirmNewUntil) {
    Spel.confirmNewUntil = millis() + 3000
    setEditorMessage("Click New again to clear the level!")
    return
  }

  Spel.confirmNewUntil = 0
  applyLevelData(Spel.levels[0])
  Spel.level.name = "Untitled"
  Spel.level.wireLimit = 99
  Spel.level.wireInterval = 2
  Spel.gameState.activeIds = []
  setEditorMessage("New level created.")
}

function serializeLevel() {
  const data = [{
    name: Spel.level.name,
    limit: Spel.level.wireLimit,
    interval: Spel.level.wireInterval,
  }]

  for (let objectArray of Spel.objectArrays) {
    for (let object of objectArray) {
      data.push({
        class: object.constructor.name,
        gridX: object.x/Spel.gridSize,
        gridY: object.y/Spel.gridSize,
        orientation: object.orientation,
        id: object.id,
        normallyActive: object.normallyActive,
      })
    }
  }

  return data
}

function exportLevel() {
  saveJSON(serializeLevel(), Spel.level.name + ".json")
  setEditorMessage("Level exported.")
}

function importLevel(file) {
  if (Spel.MODE !== 3 && Spel.MODE !== 4) return

  const backup = serializeLevel()

  try {
    let data = file.data
    if (typeof data == "string") {
      if (data.startsWith("data:")) {
        data = atob(data.split(",")[1])
      }
      data = JSON.parse(data)
    }
    if (!Object.values(data).some(entry => entry.class)) {
      console.warn("no level objects")
    }
    Spel.activeField = null
    applyLevelData(data)
    setEditorMessage("Loaded " + file.name)
  } catch (error) {
    applyLevelData(backup)
    setEditorMessage("Could not load " + file.name + ": not a valid level file.")
  }
}
