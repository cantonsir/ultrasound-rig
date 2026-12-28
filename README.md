[![Ultrasound rig: 3D-printed parts that aim ultrasound through water at the head](https://cantonsir.github.io/ultrasound-rig/images/banner.png)](https://cantonsir.github.io/ultrasound-rig/)

# Ultrasound rig

**[Open the 3D gallery](https://cantonsir.github.io/ultrasound-rig/)** to turn the whole rig, take it apart and cut it open in your browser.

This repository holds the 3D-printed parts of our set-up for transcranial ultrasound stimulation. Every part has two files:

- **STL**, ready to print. Click a picture below to turn the part in 3D here on GitHub.
- **SCAD**, the script behind it. Open it in [OpenSCAD](https://openscad.org) to change a size.

[Parts](#parts) · [How it goes together](#how-it-goes-together) · [How the chamber stays watertight](#how-the-chamber-stays-watertight) · [Printing](#printing) · [Change a size](#change-a-size) · [Other parts you need](#other-parts-you-need) · [What is in this repository](#what-is-in-this-repository)

## Parts

### Hold the water

<table>
<tr>
<td width="33%" valign="top">
<a href="parts/water_chamber/water_chamber.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/water_chamber.png" width="250" alt="Water chamber"></a><br>
<b>Water chamber</b><br>
Holds the water between the transducer and the forehead<br>
<sub>172 × 257 × 101 mm, opening 150 mm</sub><br>
<a href="parts/water_chamber/water_chamber.stl">STL</a> &nbsp; <a href="parts/water_chamber/water_chamber.scad">SCAD</a>
</td>
<td width="33%" valign="top">
<a href="parts/water_chamber/collar.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/collar.png" width="250" alt="Collar"></a><br>
<b>Collar</b><br>
Clamps the film and the gasket onto the chamber<br>
<sub>185 mm wide, 31 mm high</sub><br>
<a href="parts/water_chamber/collar.stl">STL</a> &nbsp; <a href="parts/water_chamber/collar.scad">SCAD</a>
</td>
<td width="33%" valign="top">
<a href="parts/water_chamber/gasket.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/gasket.png" width="250" alt="Gasket"></a><br>
<b>Gasket</b><br>
Seals the film against the bottom edge of the chamber<br>
<sub>164 mm wide, 1.6 mm thick<br>Cut from neoprene sheet, or printed in TPU</sub><br>
<a href="parts/water_chamber/gasket.stl">STL</a> &nbsp; <a href="parts/water_chamber/gasket.scad">SCAD</a>
</td>
</tr>
</table>

**Why the chamber has this handle.** A friction arm holds the chamber in place. A small metal adapter plate, cut by CNC, joins the two. The flat end of the handle is shaped to match that plate: four bolts, 25 mm apart, go through the handle into the plate. The plate itself sits on a small stepped screw in the end of the arm: 3/8 inch thread in the arm, 1/4 inch thread in the plate. The middle hole of the handle leaves room for the tip of that screw.

<img src="https://cantonsir.github.io/ultrasound-rig/images/chamber_handle.png" width="620" alt="The joint pulled apart, from left to right: four bolts, the flat end of the chamber handle, the adapter plate, the stepped screw and the friction arm">

<img src="https://cantonsir.github.io/ultrasound-rig/images/arm_adapter_plate.png" width="420" alt="The adapter plate from the front: four corner holes, a middle hole with four small holes around it, and the stepped screw behind it">

The plate is 38 × 38 mm and about 6 mm thick. These sizes are read from photos, so measure your own arm before you cut one.

### Aim the transducer

<table>
<tr>
<td width="33%" valign="top">
<a href="parts/transducer_mount/mount_plate.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/mount_plate.png" width="250" alt="Mount plate"></a><br>
<b>Mount plate</b><br>
Fixes the stages to the stand<br>
<sub>45 × 40 × 12 mm</sub><br>
<a href="parts/transducer_mount/mount_plate.stl">STL</a> &nbsp; <a href="parts/transducer_mount/mount_plate.scad">SCAD</a>
</td>
<td width="33%" valign="top">
<a href="parts/transducer_mount/hanging_bracket.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/hanging_bracket.png" width="250" alt="Hanging bracket"></a><br>
<b>Hanging bracket</b><br>
Hangs the up-down stage below the two horizontal stages<br>
<sub>109 × 70 × 40 mm</sub><br>
<a href="parts/transducer_mount/hanging_bracket.stl">STL</a> &nbsp; <a href="parts/transducer_mount/hanging_bracket.scad">SCAD</a>
</td>
<td width="33%" valign="top">
<a href="parts/transducer_mount/goniometer_bracket.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/goniometer_bracket.png" width="250" alt="Goniometer bracket"></a><br>
<b>Goniometer bracket</b><br>
Carries the goniometer below the up-down stage<br>
<sub>85 × 76 × 65 mm</sub><br>
<a href="parts/transducer_mount/goniometer_bracket.stl">STL</a> &nbsp; <a href="parts/transducer_mount/goniometer_bracket.scad">SCAD</a>
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="parts/transducer_mount/rotation_adapter.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/rotation_adapter.png" width="250" alt="Rotation adapter"></a><br>
<b>Rotation adapter</b><br>
Joins the rotation stage to the threaded rod; its tab shows the angle<br>
<sub>62 mm disc, 12 mm thick</sub><br>
<a href="parts/transducer_mount/rotation_adapter.stl">STL</a> &nbsp; <a href="parts/transducer_mount/rotation_adapter.scad">SCAD</a>
</td>
<td width="33%" valign="top">
<a href="parts/transducer_mount/transducer_base.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/transducer_base.png" width="250" alt="Transducer base"></a><br>
<b>Transducer base</b><br>
Joins the transducer to the rod and carries its tracker<br>
<sub>89 × 82 × 28 mm</sub><br>
<a href="parts/transducer_mount/transducer_base.stl">STL</a> &nbsp; <a href="parts/transducer_mount/transducer_base.scad">SCAD</a>
</td>
</tr>
</table>

### Track and calibrate

<table>
<tr>
<td width="33%" valign="top">
<a href="parts/head_tracker/hinged_tracker_mount.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/hinged_tracker_mount.png" width="250" alt="Hinged tracker mount"></a><br>
<b>Hinged tracker mount</b><br>
Sticks to the head with three pads and holds the head tracker<br>
<sub>103 × 49 × 9 mm</sub><br>
<a href="parts/head_tracker/hinged_tracker_mount.stl">STL</a> &nbsp; <a href="parts/head_tracker/hinged_tracker_mount.scad">SCAD</a>
</td>
<td width="33%" valign="top">
<a href="parts/calibration/calibration_holder.stl"><img src="https://cantonsir.github.io/ultrasound-rig/images/parts/calibration_holder.png" width="250" alt="Calibration holder"></a><br>
<b>Calibration holder</b><br>
Keeps the transducer at a fixed height while its output is measured<br>
<sub>96 × 95 × 89 mm</sub><br>
<a href="parts/calibration/calibration_holder.stl">STL</a> &nbsp; <a href="parts/calibration/calibration_holder.scad">SCAD</a>
</td>
</tr>
</table>

The metal screws in the pictures are not part of the STL files.

## How it goes together

Names in **bold** are the parts we made. The transducer hangs in the water and can slide 35 mm each way in three directions, tilt 20° each way in two directions, and turn.

![The rig on a test head, with the name of every part](https://cantonsir.github.io/ultrasound-rig/images/rig.png)

### Taken apart

<img src="https://cantonsir.github.io/ultrasound-rig/images/rig_apart.png" width="620" alt="The same rig with its parts pulled apart from top to bottom">

### The complete set-up

![The complete set-up](https://cantonsir.github.io/ultrasound-rig/images/full_set_up.png)

### Turn the whole model yourself

Open the [3D gallery](https://cantonsir.github.io/ultrasound-rig/). You can turn the rig, take it apart, cut it open, and save any view as a figure.

## How the chamber stays watertight

<img src="https://cantonsir.github.io/ultrasound-rig/images/chamber_seal.png" width="620" alt="Cut through the bottom edge of the chamber: chamber wall, film, V-shaped groove, screw, collar, O-rings and gasket">

1. The film stretches under the opening and folds up around the outside.
2. Two O-rings press the film into two grooves in the wall.
3. The collar slides over it from below. The gasket sits between the collar and the bottom edge of the chamber.
4. Eight M3 screws press into a V-shaped groove. The slope of the groove pulls the collar tight, which squeezes the gasket.

## Printing

| Part | Material | Settings |
|---|---|---|
| Water chamber, collar, rotation adapter | PETG | 0.2 mm layers, 6 walls, 50% infill |
| Gasket, if you print it | TPU | 0.2 mm layers, 6 walls, 50% infill |
| Mount plate, goniometer bracket | PETG | Not recorded |
| Hanging bracket, transducer base, hinged tracker mount, calibration holder | Not recorded | Not recorded |

- **Gasket:** we cut ours from a neoprene rubber sheet, 1/16 inch (1.6 mm) thick. Cut an outer circle of 163.7 mm and an inner circle of 151 mm (diameters). Printing it in TPU is the other way.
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
| Sheet for the gasket | [Neoprene rubber sheet](https://www.amazon.com/dp/B0BKQRN7S6), 1/16 inch (1.6 mm) thick |
| Tracking | NDI Polaris camera and two Brainsight trackers |
| Stand for the stages | C-stand with boom |
| Arm that holds the chamber | Friction arm with a 5/8 inch stud, and a CNC-cut metal adapter plate |
| Screw between arm and plate | 3/8 to 1/4 inch thread adapter, male on both ends, without a collar in the middle |

## What is in this repository

```text
ultrasound-rig/
├── parts/
│   ├── water_chamber/       chamber, collar, gasket and their shared sizes
│   ├── transducer_mount/    plate, brackets, rotation adapter, transducer base
│   ├── head_tracker/        hinged tracker mount
│   └── calibration/         calibration holder
├── docs/                    code of the 3D gallery
├── images/                  pictures on this page
├── tools/export_stl.sh      makes every STL file again from the scripts
├── index.html               opens the 3D gallery at the web address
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
