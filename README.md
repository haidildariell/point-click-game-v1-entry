# The Last Lighthouse Keeper

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/haidildariell/point-click-game-v1-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/haidildariell/point-click-game-v1-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

https://make.fun/bounty/best-point-and-click-game-20261206-2000

Point-and-click misteri satu adegan: senja terakhir sebelum badai di interior
mercusuar. Maren, penjaga mercusuar terakhir, harus menyalakan lentera sebelum
malam tiba. Klik teleskop kuningan, peti laut terkunci, dan lentera — pakai
kunci berkarat dan kaleng minyak dari inventory untuk membuka jalan menuju
cahaya.

## Cara main

- Klik **teleskop** untuk melihat badai mendekat.
- Klik **peti laut** — kunci berkarat membukanya, revealing sumbu cadangan.
- Klik **lentera** — minyak menyalakan api, mercusuar hidup, adegan menang.
- Inventory di kanan bawah: klik item untuk memilihnya. Tombol restart dan
  suara ada di HUD atas.

## Teknologi

Canvas 2D murni, tanpa library dan tanpa network request. Semua adegan
dilukis prosedural (langit senja, laut, interior kayu, karakter Maren).
Suara memakai WebAudio tanpa file eksternal.

## Build dossier

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```
