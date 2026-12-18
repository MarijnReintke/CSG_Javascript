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
  Spel.wires.splice(0,Spel.wires.length)
  Spel.lasers.splice(0,Spel.lasers.length)
  Spel.wire = undefined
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
  if (Spel.wireStarts.length == 0 || Spel.bombs.length == 0 || Spel.exits.length == 0) {
    setEditorMessage("Place an Exit, a WireStart, and a Bomb before playtesting!")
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
