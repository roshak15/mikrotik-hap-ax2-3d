# MikroTik hAP ax² — Interaktivní 3D model

Interaktivní webová 3D aplikace (Three.js + WebGL) pro prohlížení rozebíratelného CAD/produktového modelu routeru **MikroTik hAP ax² (`C52iG-5HaxD2HaxD-TC`) v2**, postaveného podle oficiální dokumentace a blokového schématu.

## Funkce
- Plynulé otáčení, zoom a posun (myš i dotyk).
- Posuvník **Složený ↔ Rozložený** řídící reálnou animaci `Frame 1–40` přímo z exportovaného `.glb`.
- **Interaktivní 3D popisky (1–9)** sledované v reálném čase na všech dílech šasi i PCB (`IPQ-6010`, `QCA8075`, `QCN-5022`, `QCN-5052`, `1 GB RAM`, `128 MB NAND`, `PoE in/out`, `4× PIFA Wi-Fi 6`, čirý stojánek atd.).
- Přepínače kamery (`Izometrie`, `Přední I/O`, `Deska PCB`, `Zadní kryt`, `Shora`), auto-rotace a skrývání jednotlivých dílů.
- Vestavěná galerie s finálními **Blender Cycles FullHD rendery** a **360° MP4 turntable videem**.

## Zdrojové podklady
- Oficiální manuál: [MikroTik hAP ax² PDF](https://manual.mikrotik.com/assets/files/hap-ax-2-081181928e81c70efdbe1b420d477b7f.pdf)
- 3D model: `assets/mikrotik_hap_ax2_v2.glb` (9 samostatných dílů, 4 vložené PNG textury, 6 glTF animačních stop)
