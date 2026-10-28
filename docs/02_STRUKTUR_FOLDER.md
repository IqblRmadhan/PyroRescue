# Struktur Folder PyroRescue

```text
pyrorescue/
│
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       ├── GameController.php
│   │       └── ProgressController.php
│   └── Models/
│       ├── Level.php
│       ├── Challenge.php
│       └── UserLevelProgress.php
│
├── database/
│   ├── migrations/
│   └── seeders/
│       ├── LevelSeeder.php
│       └── ChallengeSeeder.php
│
├── public/
│   └── assets/
│       ├── characters/
│       ├── tiles/
│       ├── effects/
│       └── ui/
│
├── resources/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   ├── app.js
│   │   ├── auth/
│   │   │   └── AuthPassword.js
│   │   ├── ui/
│   │   │   └── PageLoader.js
│   │   └── game/
│   │       ├── main.js
│   │       ├── audio/
│   │       ├── core/
│   │       ├── ui/
│   │       ├── world/
│   │       ├── levels/
│   │       │   ├── level1/
│   │       │   ├── level2/
│   │       │   └── level3/
│   │       └── scenes/
│   │           ├── GameSceneBase.js
│   │           ├── Level1Scene.js
│   │           ├── Level2Scene.js
│   │           └── Level3Scene.js
│   └── views/
│       ├── layouts/
│       │   └── app.blade.php
│       ├── dashboard.blade.php
│       ├── level-select.blade.php
│       ├── progress.blade.php
│       └── game/
│           ├── play.blade.php
│           └── tutorial.blade.php
│
├── routes/
│   └── web.php
│
├── .env
├── package.json
└── vite.config.js
```

## Folder penting

### `resources/js/game`

Entry point game berada di `main.js`. Modul gameplay dibagi berdasarkan tanggung jawab:

- `audio`: musik dan efek suara;
- `core`: validator, progres, skor, dan pengelola misi;
- `ui`: editor, dialog, tutorial, serta komponen antarmuka game;
- `world`: grid, kamera, penanda, dan utilitas peta;
- `levels/level1` sampai `levels/level3`: data, aset, peta, dan logika khusus tiap level;
- `scenes`: scene Phaser dan kelas dasar scene.

### `resources/js/game/scenes`

Gunakan satu scene per level agar mudah dipahami.

### `public/assets`

Contoh:

```text
public/assets/characters/firefighter.webp
public/assets/effects/fire.webp
public/assets/effects/water.webp
public/assets/tiles/grass.webp
```

## Jangan dibuat dulu

- repository pattern;
- service layer terlalu banyak;
- websocket;
- microservice;
- admin panel;
- React/Vue SPA;
- multiplayer.

Tambahkan hanya jika benar-benar dibutuhkan.
