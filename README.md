![Ultrasound rig: 3D-printed parts that aim ultrasound through water at the head](images/banner.png)

# Ultrasound rig

This repository holds the 3D-printed parts of our set-up for transcranial ultrasound stimulation. Every part has two files:

- **STL**, ready to print. Click one to turn it in 3D here on GitHub.
- **SCAD**, the script behind it. Open it in [OpenSCAD](https://openscad.org) to change a size.

[Parts](#parts) · [How it goes together](#how-it-goes-together) · [How the chamber stays watertight](#how-the-chamber-stays-watertight) · [Printing](#printing) · [Change a size](#change-a-size) · [Other parts you need](#other-parts-you-need) · [What is in this repository](#what-is-in-this-repository)

## Parts

### Hold the water

| | Part | What it does | Size | Files |
|:-:|---|---|---|---|
| <img src="images/parts/water_chamber.png" width="200" alt="Water chamber"> | **Water chamber** | Holds the water between the transducer and the forehead | 172 × 257 × 101 mm, opening 150 mm | [STL](parts/water_chamber/water_chamber.stl) · [SCAD](parts/water_chamber/water_chamber.scad) |
| <img src="images/parts/collar.png" width="200" alt="Collar"> | **Collar** | Clamps the film and the gasket onto the chamber | 185 mm wide, 31 mm high | [STL](parts/water_chamber/collar.stl) · [SCAD](parts/water_chamber/collar.scad) |
| <img src="images/parts/gasket.png" width="200" alt="Gasket"> | **Gasket** | Seals the film against the bottom edge of the chamber | 164 mm wide, 1.6 mm thick | [STL](parts/water_chamber/gasket.stl) · [SCAD](parts/water_chamber/gasket.scad) |

### Aim the transducer

| | Part | What it does | Size | Files |
|:-:|---|---|---|---|
| <img src="images/parts/mount_plate.png" width="200" alt="Mount plate"> | **Mount plate** | Fixes the stages to the stand | 45 × 40 × 12 mm | [STL](parts/transducer_mount/mount_plate.stl) · [SCAD](parts/transducer_mount/mount_plate.scad) |
| <img src="images/parts/hanging_bracket.png" width="200" alt="Hanging bracket"> | **Hanging bracket** | Hangs the up-down stage below the two horizontal stages | 109 × 70 × 40 mm | [STL](parts/transducer_mount/hanging_bracket.stl) · [SCAD](parts/transducer_mount/hanging_bracket.scad) |
| <img src="images/parts/goniometer_bracket.png" width="200" alt="Goniometer bracket"> | **Goniometer bracket** | Carries the goniometer below the up-down stage | 85 × 76 × 65 mm | [STL](parts/transducer_mount/goniometer_bracket.stl) · [SCAD](parts/transducer_mount/goniometer_bracket.scad) |
| <img src="images/parts/rotation_adapter.png" width="200" alt="Rotation adapter"> | **Rotation adapter** | Joins the rotation stage to the threaded rod; its tab shows the angle | 62 mm disc, 12 mm thick | [STL](parts/transducer_mount/rotation_adapter.stl) · [SCAD](parts/transducer_mount/rotation_adapter.scad) |
| <img src="images/parts/transducer_base.png" width="200" alt="Transducer base"> | **Transducer base** | Joins the transducer to the rod and carries its tracker | 89 × 82 × 28 mm | [STL](parts/transducer_mount/transducer_base.stl) · [SCAD](parts/transducer_mount/transducer_base.scad) |

### Track and calibrate

| | Part | What it does | Size | Files |
|:-:|---|---|---|---|
| <img src="images/parts/hinged_tracker_mount.png" width="200" alt="Hinged tracker mount"> | **Hinged tracker mount** | Sticks to the head with three pads and holds the head tracker | 103 × 49 × 9 mm | [STL](parts/head_tracker/hinged_tracker_mount.stl) · [SCAD](parts/head_tracker/hinged_tracker_mount.scad) |
| <img src="images/parts/calibration_holder.png" width="200" alt="Calibration holder"> | **Calibration holder** | Keeps the transducer at a fixed height while its output is measured | 96 × 95 × 89 mm | [STL](parts/calibration/calibration_holder.stl) · [SCAD](parts/calibration/calibration_holder.scad) |

The metal screws in the pictures are not part of the STL files.

## How it goes together

Names in **bold** are the parts we made. The transducer hangs in the water and can slide 35 mm each way in three directions, tilt 20° each way in two directions, and turn.

![The rig on a test head, with the name of every part](images/rig.png)

<details>
<summary><b>See it taken apart</b></summary>
<br>

![The same rig with its parts pulled apart from top to bottom](images/rig_apart.png)

</details>

<details>
<summary><b>See the complete set-up with the bed, the stands and the camera</b></summary>
<br>

![The complete set-up](images/full_set_up.png)

</details>

You can also turn the whole model yourself. Download this repository, run the line below in its folder, and open <http://localhost:8000>:

```bash
python3 -m http.server --directory docs
```

## How the chamber stays watertight

<img src="images/chamber_seal.png" width="620" alt="Cut through the bottom edge of the chamber: chamber wall, film, V-shaped groove, screw, collar, O-rings and gasket">

1. The film stretches under the opening and folds up around the outside.
2. Two O-rings press the film into two grooves in the wall.
3. The collar slides over it from below. The gasket sits between the collar and the bottom edge of the chamber.
4. Eight M3 screws press into a V-shaped groove. The slope of the groove pulls the collar tight, which squeezes the gasket.

## Printing

| Part | Material | Settings |
|---|---|---|
| Water chamber, collar, rotation adapter | PETG | 0.2 mm layers, 6 walls, 50% infill |
| Gasket | TPU | 0.2 mm layers, 6 walls, 50% infill |
| Mount plate, goniometer bracket | PETG | Not recorded |
| Hanging bracket, transducer base, hinged tracker mount, calibration holder | Not recorded | Not recorded |

- **Collar:** turn it over in the slicer, wide side on the bed, so that it needs fewer supports.
- **Hinged tracker mount:** prints in one piece with the hinges already joined. There is a 0.4 mm gap around each hinge pin.

Four parts take heat-set inserts:

| Part | Inserts |
|---|---|
| Mount plate | 4 × M5 and 1 × 1/4 inch |
| Hanging bracket | 4 × M5 |
| Goniometer bracket | 4 × M4 |
| Collar | 8 × M3 |

The rotation adapter has a 7.4 mm hole for one more 1/4 inch insert.

## Change a size

1. Open a `.scad` file in OpenSCAD. The sizes are at the top, in millimetres.
2. Change a number and press **F5** to look, then **F6** and **F7** to save the STL file.

The chamber, the collar and the gasket share their main sizes in [`chamber_sizes.scad`](parts/water_chamber/chamber_sizes.scad), so a new opening or wall changes the chamber and the collar together. Set the outer width of the gasket in its own file.

To make all STL files again in one go:

```bash
tools/export_stl.sh
```

## Other parts you need

| Part | What we use |
|---|---|
| Ultrasound transducer | Sonic Concepts H-115 |
| Three linear stages | Ganwei, 70 mm travel |
| Two-axis goniometer and rotation stage | 20° tilt each way, full turn |
| Joint between rod and transducer base | GEPULY mini tripod adapter |
| Threaded rod | 1/4 inch |
| Film | TPU, 0.1 mm thick |
| Two O-rings | 3 mm thick |
| Tracking | NDI Polaris camera and two Brainsight trackers |
| Stand for the stages | C-stand with boom |

## What is in this repository

```text
ultrasound-rig/
├── parts/
│   ├── water_chamber/       chamber, collar, gasket and their shared sizes
│   ├── transducer_mount/    plate, brackets, rotation adapter, transducer base
│   ├── head_tracker/        hinged tracker mount
│   └── calibration/         calibration holder
├── docs/                    3D gallery of the whole set-up
├── images/                  pictures on this page
├── tools/export_stl.sh      makes every STL file again from the scripts
├── LICENSE
└── README.md
```

## Good to know

- The STL files come straight from the scripts next to them.
- The first script of the rotation adapter was not kept. The one here was rebuilt from the printed part's STL file.
- The test head is not included, because it was made from a scan of a real head. In the pictures it has a plain face.
- In the gallery, many bought parts were drawn from photos, so their sizes are approximate.

## License

[Creative Commons Attribution 4.0 (CC BY 4.0)](LICENSE). You may use, change and share these files, also commercially, as long as you credit this repository and say what you changed.
