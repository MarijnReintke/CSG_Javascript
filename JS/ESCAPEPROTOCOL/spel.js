const ESCAPEPROTOCOL_ASSET_BASE = new URL("spelAssets/", document.currentScript.src)

function gameAssetPath(path) {
  return new URL(path, ESCAPEPROTOCOL_ASSET_BASE).href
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
  static wireSelected = false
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
  static wires = []
  static bombs = []
  static tiles = []
  static wireStarts = []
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
  static objects = [Bomb, Button, Door, Exit, WireStart, LaserCannon, Obstruction, Sensor, Switch, Tile]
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
  static backgroundPatternColors = {
    first: "#0D0811",
    second: "#19121E"
  }
  static menuBackgroundPatternColors = {
    first: "#332D3D",
    second: "#393448"
  }
  static backgroundPatternSize = 48
  static backgroundPatternAngle = -15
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
  static sfxVolume = 1
  static musicVolume = 1
  static activeVolumeSlider = null
  static wire = null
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
  Spel.menuStartButton = new MenuStartButton(width/2-Spel.gridSize*4*1.5,height/2+Spel.gridSize*0.25)
  Spel.levelSelectButton = new LevelSelectButton(width/2+Spel.gridSize*4*1.5,height/2+Spel.gridSize*0.25)
  Spel.levelEditorButton = new LevelEditorButton(width/2,height/2+Spel.gridSize*4.25)
  Spel.menuButton = new MenuButton(width-Spel.gridSize*3.5,Spel.gridSize*1.25)
  Spel.backButton = new BackButton(Spel.gridSize*3.5,Spel.gridSize*2.25)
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
    music.setVolume(0.1*Spel.musicVolume)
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
    drawMenuVolumeSliders()
  }

  if (Spel.MODE == 0 || Spel.MODE == "LEVELSELECT") {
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
      track.setVolume(0.1*Spel.musicVolume)
    }
  }

  music.setVolume(0)
  if (!music.isPlaying()) {
    music.loop()
  }
  music.setVolume(0.1*Spel.musicVolume, 1)
}

function resetDeathMusicFade() {
  Spel.deathMusicFadeStartedAt = null
  Spel.deathMusicFadeCompleted = false
  Spel.deathMusicFadeTracks = []
  for (const music of Object.values(Spel.backgroundMusic)) {
    music.rate(1)
    music.setVolume(0.1*Spel.musicVolume)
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

  if (name == 'buttonSelect') {
    effect.rate(0.45)
  } else if (name == 'undo') {
    effect.rate(random(0.8,1.2))
  }
  if (name == "step") {
    effect.rate(random(0.8,1.2))
  }
  effect.setVolume(getSoundEffectBaseVolume(name)*Spel.sfxVolume)
  effect.stop()
  effect.play()
}

function getSoundEffectBaseVolume(name) {
  if (name == "explosion" || name == "undo") {
    return 0.5
  }
  if (name == 'countdown1' || name == 'countdown2' || name == 'countdown3' || name == 'countdown4' || name == 'countdown5') {
    return 0.1
  }
  if (name == 'hurt' || name == 'zap') {
    return 0.2
  }
  if (name == 'buttonSelect') {
    return 0.075
  }
  if (name == 'step') {
    return 0.4
  }
  return 0.3
}

function setSfxVolume(volume) {
  Spel.sfxVolume = volume
  for (const [name, effect] of Object.entries(Spel.soundEffects)) {
    if (effect.isPlaying()) {
      effect.setVolume(getSoundEffectBaseVolume(name)*volume,0.05)
    }
  }
}

function setMusicVolume(volume) {
  Spel.musicVolume = volume
  for (const music of Object.values(Spel.backgroundMusic)) {
    music.setVolume(0.1*volume,0.05)
  }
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
  if (!Spel.hasContinued) {
    background(0)
    return
  }

  const tileSize = Spel.backgroundPatternSize
  const scrollDistance = millis() * 0.012
  const scrollPeriod = tileSize * 2
  const offsetX = -(scrollDistance % scrollPeriod)
  const offsetY = (scrollDistance * 0.45) % scrollPeriod
  const gridExtent = Math.ceil(Math.hypot(width,height)/(2*tileSize)) + 3
  const isMenuOrLevelSelect = Spel.MODE == 0 || Spel.MODE == "LEVELSELECT"
  const colors = isMenuOrLevelSelect
    ? Spel.menuBackgroundPatternColors
    : Spel.backgroundPatternColors

  background(colors.first)
  push()
    translate(width/2,height/2)
    rotate(Spel.backgroundPatternAngle)
    noStroke()
    fill(colors.second)
    for (let column = -gridExtent; column <= gridExtent; column++) {
      for (let row = -gridExtent; row <= gridExtent; row++) {
        if ((column + row) % 2 === 0) {
          rect(column * tileSize + offsetX, row * tileSize + offsetY, tileSize, tileSize)
        }
      }
    }
  pop()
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
  let xOffset = 0
  let yOffset = sin(frameCount)*10
  push()
    translate(xOffset,yOffset)
    textAlign(CENTER,CENTER)
    textStyle(BOLD)
    textSize(125*Spel.gridScale)
    text("[ESCAPE PROTOCOL]",width/2+7,225*Spel.gridScale+7)
    stroke(0,0,0)
    strokeWeight(7)
    fill(255,255,255)
    textSize(125*Spel.gridScale)
    text("[ESCAPE PROTOCOL]",width/2,225*Spel.gridScale)
  pop()
}

function drawMenuBorders() {
  let progress = Math.min((millis()-Spel.menuBorderTransitionStartedAt)/700, 1)
  let borderProgress = 1-Math.pow(1-progress, 3)
  let borderHeight = 50*Spel.gridScale
  let panelHeight = borderHeight+Math.max(0,height/2-borderHeight)*(1-borderProgress)
  push()
    fill(0,0,0)
    noStroke()
    rect(0,0,width,panelHeight)
    rect(0,height-panelHeight,width,panelHeight)
  pop()
}

function getMenuVolumeSliders() {
  const scale = Spel.gridScale
  const y = height - 110*scale

  return [
    {name: "sfx", label: "SFX Volume", value: Spel.sfxVolume, x: width*0.175, width: width*0.25, labelY: y - 72*scale, y},
    {name: "music", label: "Music Volume", value: Spel.musicVolume, x: width*0.575, width: width*0.25, labelY: y - 72*scale, y}
  ]
}

function drawMenuVolumeSliders() {
  const scale = Spel.gridScale
  const labelYOffset = sin(frameCount)*3

  push()
    textAlign(CENTER,CENTER)
    textStyle(BOLD)
    textSize(30*scale)
    for (const slider of getMenuVolumeSliders()) {
      fill(255)
      noStroke()
      text(slider.label,slider.x + slider.width/2,slider.labelY + labelYOffset)

      const trackHeight = Math.round(20*scale)
      const trackX = Math.round(slider.x)
      const trackY = Math.round(slider.y - trackHeight/2)
      const trackWidth = Math.round(slider.width)
      const filledWidth = Math.round(slider.value*slider.width)
      const handleX = Math.round(slider.x + slider.value*slider.width)

      rectMode(CORNER)
      fill(181,165,212)
      rect(trackX,trackY,trackWidth,trackHeight)
      fill(255,194,13)
      rect(trackX,trackY,filledWidth,trackHeight)
      const orbFrame = Math.floor(frameCount/6) % Spel.elecOrbSprites.length
      imageMode(CENTER)
      image(Spel.elecOrbSprites[orbFrame],handleX,slider.y,Spel.gridSize*2,Spel.gridSize*2)
    }
  pop()
}

function updateMenuVolumeSlider(name) {
  const slider = getMenuVolumeSliders().find(candidate => candidate.name === name)
  if (!slider) {
    return
  }

  const volume = constrain((mouseX - slider.x)/slider.width,0,1)
  if (name === "sfx") {
    setSfxVolume(volume)
  } else {
    setMusicVolume(volume)
  }
}

function mousePressed() {
  if (!Spel.hasContinued || Spel.MODE !== 0 || mouseButton !== LEFT) {
    return
  }

  const scale = Spel.gridScale
  const slider = getMenuVolumeSliders().find(candidate =>
    mouseX >= candidate.x - 22*scale &&
    mouseX <= candidate.x + candidate.width + 22*scale &&
    Math.abs(mouseY - candidate.y) <= 24*scale
  )
  if (!slider) {
    return
  }

  Spel.activeVolumeSlider = slider.name
  updateMenuVolumeSlider(slider.name)
  return false
}

function mouseDragged() {
  if (Spel.activeVolumeSlider === null) {
    return
  }
  if (Spel.MODE !== 0) {
    Spel.activeVolumeSlider = null
    return
  }

  updateMenuVolumeSlider(Spel.activeVolumeSlider)
  return false
}

function mouseReleased() {
  Spel.activeVolumeSlider = null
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

  const allObjectArrays = [Spel.wires, ...Spel.objectArrays, Spel.elecOrbs, [Spel.entrance], Spel.lasers];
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
  }
  pop()

  push()
    translate(xOffset,yOffset)
    if (!showSingleLayer || visibleLayer == 1) {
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
    if (Spel.MODE == 1 && Spel.wires.length == 0 && Spel.wireStarts.length > 0) {
      let yOffset = sin(frameCount*2)*5
      push()
        imageMode(CENTER)
        translate(Spel.wireStarts[0].x+Spel.gridSize/2,Spel.wireStarts[0].y+yOffset-Spel.gridSize)
        rotate(-90)
        image(Spel.arrowPNG,0,0,Spel.gridSize,Spel.gridSize)
      pop()
    }

    if (Spel.MODE == 1 && Spel.bombs.length > 0 && !Spel.bombConnected) {
      let yOffset = sin(frameCount*2)*5
      push()
        imageMode(CENTER)
        tint(255,Spel.wires.length == 0 && Spel.wireStarts.length > 0 ? 1 : 0.5)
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
      if (Spel.wires.length == 0) {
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
    if (Spel.level.wireLimit - Spel.wires.length > 0) {
    fill(255,255,0)
    }
    else {
      fill(255,150,0)
    }
    textSize(75*gridScale)
    text(Spel.level.wireLimit - Spel.wires.length, 10*gridScale, Spel.gridHeight*Spel.gridSize + 75*gridScale);
    textSize(40*gridScale)
    text("Wire Left", String(Spel.level.wireLimit - Spel.wires.length).length * 50*gridScale + 15*gridScale, Spel.gridHeight*Spel.gridSize + 75*gridScale);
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
  Spel.bombConnected = Spel.wires.length > 0 && Spel.bombs.length > 0 &&
    Spel.wires[Spel.wires.length-1].x == Spel.bombs[0].x && Spel.wires[Spel.wires.length-1].y == Spel.bombs[0].y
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

  if (!Spel.wire) {
    Spel.wire = new Wire
  }

  Spel.wire.x = cellX
  Spel.wire.y = cellY

  Spel.wire = updateWirePlacement(Spel.wire,cellX,cellY,leftPressed)

  updateBombConnected()

  drawAll()

  if (mouseIsPressed === true && mouseButton === LEFT) { 
    fill(255,255,255,0.25)
    ellipse(mouseX-Spel.widthOffset,mouseY-Spel.heightOffset,Spel.gridSize)
  }
  else if (Spel.wires.length > 0 && Spel.wires[Spel.wires.length-1].x == cellX && Spel.wires[Spel.wires.length-1].y == cellY) {
    fill(255,255,255,0.25)
    ellipse(cellX+Spel.gridSize/2,cellY+Spel.gridSize/2,Spel.gridSize)
  }
  else if (Spel.wires.length == 0 && Spel.wireStarts[0] && Spel.wireStarts[0].x == cellX && Spel.wireStarts[0].y == cellY) {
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

  const hasSinglePlacementLimit = Spel.selectedObject == Bomb || Spel.selectedObject == WireStart || Spel.selectedObject == Exit
  if (!validPosition(Spel.currentObject)) {
    if (mouseIsPressed === true && mouseButton === LEFT &&
        !objectOutOfBounds(Spel.currentObject) && !hasFloorUnder(Spel.currentObject)) {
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

  if (Spel.selectedObject == WireStart && !Spel.currentObject.hasWallBehind()) {
    if (mouseIsPressed === true && mouseButton === LEFT) {
      showPlacementHint("Place the WireStart against a wall, facing away from it.")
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
    if (Spel.selectedObject == Bomb || Spel.selectedObject == WireStart || Spel.selectedObject == Exit) {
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

  if (objectOutOfBounds(obj)) {
    return false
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

function objectOutOfBounds(obj) {
  for (let a = 0; a < obj.height / Spel.gridSize; a++) {
    const objY = obj.y + a * Spel.gridSize;
    for (let b = 0; b < obj.width / Spel.gridSize; b++) {
      const objX = obj.x + b * Spel.gridSize;

      if (outOfBounds(objX,objY)) {
        return true
      }
    }
  }

  return false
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
    wireStates: Spel.wires.map(wire => ({electrified: wire.electrified})),
    wireStartStates: Spel.wireStarts.map(wire => ({electrified: wire.electrified})),
    bombStates: Spel.bombs.map(bomb => ({spriteIndex: bomb.spriteIndex})),
    buttonStates: Spel.buttons.map(button => ({pressed: button.pressed})),
    elecOrbStates: Spel.elecOrbs.map(orb => ({
      currentWireIndex: Spel.wires.indexOf(orb.currentWire),
      targetX: orb.targetX,
      targetY: orb.targetY,
    })),
    moves: Spel.moves,
  })
}

function tick() {
  if (Spel.moves <= 0 || Spel.wires.length == 0) {
    return
  }

  Spel.gameState.movesBeforeInterval--
  if (Spel.gameState.movesBeforeInterval == 0) {
    Spel.elecOrbs[0].nextWire()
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
  for (let wire of Spel.wires) {
    wire.electrified = false
  }
  for (let bomb of Spel.bombs) {
    bomb.spriteIndex = 0
  }
  for (let button of Spel.buttons) {
    button.pressed = false
  }


  if (mode == 2) {
    let elecOrb = new ElecOrb(Spel.wireStarts[0].x,Spel.wireStarts[0].y)
    Spel.elecOrbs.push(elecOrb)
    Spel.explosionTick = 0
    Spel.gameState.movesBeforeInterval = Spel.level.wireInterval
    Spel.moves = Spel.wires.length*Spel.level.wireInterval
    Spel.plr.spawn()
    Spel.gameStates.splice(0,Spel.gameStates.length)
    saveGameState()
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
  previousState.wireStates.forEach((state, index) => {
    Spel.wires[index].electrified = state.electrified
  })
  previousState.wireStartStates.forEach((state, index) => {
    Spel.wireStarts[index].electrified = state.electrified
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
    orb.currentWire = state.currentWireIndex < 0 ? undefined : Spel.wires[state.currentWireIndex]
    orb.targetX = state.targetX
    orb.targetY = state.targetY
    if (Spel.LEVELCOMPLETE) {
      orb.x = orb.targetX
      orb.y = orb.targetY
    }
  })
  Spel.elecs.splice(0,Spel.elecs.length)
  let wire = Spel.wires[Spel.wires.indexOf(Spel.elecOrbs[0].currentWire)]
  if (wire) {
    wire.electrified = true
  }
  for (let wire of [...Spel.wireStarts,...Spel.wires]) {
    if (wire.electrified) {
      wire.findShape()
      Spel.elecs.push(new Electricity(wire,wire.shape))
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
      if (Spel.moves > 0 && Spel.wires.length > 0) {
        tick()
        playSoundEffect("undo")
      }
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
