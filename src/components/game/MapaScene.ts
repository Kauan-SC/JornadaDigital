import * as Phaser from "phaser";

const TILESETS: { name: string; image: string }[] = [
  { name: "Room_Builder_Office_32x32", image: "Room_Builder_Office_32x32" },
  { name: "Modern_Office_Shadowless_32x32", image: "Modern_Office_Shadowless_32x32" },
  { name: "Modern_Office_Black_Shadow_32x32", image: "Modern_Office_Black_Shadow_32x32" },
  // mesmo PNG, segundo tileset (firstgid 1073) do mapa
  { name: "Modern_Office_Black_Shadow_32x32_b", image: "Modern_Office_Black_Shadow_32x32" },
];

// Spritesheets MetroCity: frames 32x32, 24 colunas, 6 frames por direção.
const FRAME = 32;
const COLS = 24;
const DIRECOES = { down: 0, right: 6, up: 12, left: 18 } as const;
type Direcao = keyof typeof DIRECOES;

// Camadas do personagem (ordem = de baixo para cima) e a linha do sheet usada.
const CAMADAS = [
  { key: "body", file: "Body", row: 0 }, // linha = tom de pele (0 a 5)
  { key: "suit", file: "Suit1", row: 1 },
  { key: "hair", file: "Hair", row: 0 },
] as const;

const VELOCIDADE = 110;
const ESCALA_JOGADOR = 2;

export class MapaScene extends Phaser.Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
  private jogador!: Phaser.Physics.Arcade.Sprite;
  private seguidores: Phaser.GameObjects.Sprite[] = [];
  private direcao: Direcao = "down";
  private profundidadeJogador = 1000;

  constructor() {
    super("MapaScene");
  }

  preload() {
    this.load.image("Room_Builder_Office_32x32", "/assets/Room_Builder_Office_32x32.png");
    this.load.image("Modern_Office_Shadowless_32x32", "/assets/Modern_Office_Shadowless_32x32.png");
    this.load.image("Modern_Office_Black_Shadow_32x32", "/assets/Modern_Office_Black_Shadow_32x32.png");
    this.load.tilemapTiledJSON("mapa", "/assets/escritorio_final.json");

    CAMADAS.forEach((c) =>
      this.load.spritesheet(c.key, `/assets/characters/${c.file}.png`, {
        frameWidth: FRAME,
        frameHeight: FRAME,
      }),
    );
  }

  create() {
    const map = this.make.tilemap({ key: "mapa" });
    const tilesets = TILESETS.map((t) => map.addTilesetImage(t.name, t.image)!);

    // Profundidade de cada camada = ordem no Tiled (de baixo para cima).
    map.layers.forEach((l, i) =>
      map.createLayer(l.name, tilesets)?.setDepth(i),
    );
    // Jogador fica logo abaixo das paredes, acima do resto.
    const idxParedes = map.layers.findIndex(
      (l) => l.name === "Paredes_Verticais",
    );
    this.profundidadeJogador = idxParedes >= 0 ? idxParedes - 0.5 : 1000;

    this.criarAnimacoes();
    this.criarColisoes(map);
    this.criarJogador(map);

    // Não bloqueia teclas globais da página (ex.: atalhos da home).
    this.input.keyboard!.disableGlobalCapture();
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys("W,A,S,D") as typeof this.wasd;

    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.startFollow(this.jogador, true, 0.15, 0.15);
    this.cameras.main.setZoom(1.5);
  }

  private criarAnimacoes() {
    CAMADAS.forEach((c) => {
      (Object.keys(DIRECOES) as Direcao[]).forEach((dir) => {
        const inicio = c.row * COLS + DIRECOES[dir];
        this.anims.create({
          key: `${c.key}-walk-${dir}`,
          frames: this.anims.generateFrameNumbers(c.key, {
            start: inicio,
            end: inicio + 5,
          }),
          frameRate: 8,
          repeat: -1,
        });
      });
    });
  }

  private criarColisoes(map: Phaser.Tilemaps.Tilemap) {
    const obstaculos = this.physics.add.staticGroup();
    const camada = map.getObjectLayer("Collisions");
    camada?.objects.forEach((o) => {
      if (!o.width || !o.height) return;
      const zona = this.add.zone(
        o.x! + o.width / 2,
        o.y! + o.height / 2,
        o.width,
        o.height,
      );
      obstaculos.add(zona);
    });
    this.obstaculos = obstaculos;
  }

  private obstaculos!: Phaser.Physics.Arcade.StaticGroup;

  private criarJogador(map: Phaser.Tilemaps.Tilemap) {
    // Spawn no corredor inferior, livre de colisões.
    const x = 742;
    const y = Math.min(875, map.heightInPixels - 40);

    const base = CAMADAS[0];
    this.jogador = this.physics.add.sprite(x, y, base.key, base.row * COLS);
    this.jogador.setScale(ESCALA_JOGADOR);
    this.jogador.setCollideWorldBounds(true);
    // Hitbox só nos pés, para poder passar rente aos móveis.
    this.jogador.body!.setSize(14, 10);
    this.jogador.body!.setOffset(9, 21);

    this.seguidores = CAMADAS.slice(1).map((c) =>
      this.add.sprite(x, y, c.key, c.row * COLS).setScale(ESCALA_JOGADOR),
    );

    this.physics.add.collider(this.jogador, this.obstaculos);
  }

  update() {
    const esq = this.cursors.left.isDown || this.wasd.A.isDown;
    const dir = this.cursors.right.isDown || this.wasd.D.isDown;
    const cima = this.cursors.up.isDown || this.wasd.W.isDown;
    const baixo = this.cursors.down.isDown || this.wasd.S.isDown;

    const vx = (dir ? 1 : 0) - (esq ? 1 : 0);
    const vy = (baixo ? 1 : 0) - (cima ? 1 : 0);

    this.jogador.setVelocity(vx, vy);
    if (vx || vy) {
      this.jogador.body!.velocity.normalize().scale(VELOCIDADE);
      if (vy < 0) this.direcao = "up";
      else if (vy > 0) this.direcao = "down";
      if (vx < 0) this.direcao = "left";
      else if (vx > 0) this.direcao = "right";
    }

    const movendo = vx !== 0 || vy !== 0;
    const sprites = [this.jogador, ...this.seguidores];
    sprites.forEach((s, i) => {
      s.setPosition(
        i === 0 ? s.x : this.jogador.x,
        i === 0 ? s.y : this.jogador.y,
      );
      s.setDepth(this.profundidadeJogador + i * 0.01);
      const camada = CAMADAS[i];
      if (movendo) {
        s.anims.play(`${camada.key}-walk-${this.direcao}`, true);
      } else {
        s.anims.stop();
        s.setFrame(camada.row * COLS + DIRECOES[this.direcao]);
      }
    });
  }
}
