/* Everything the gallery shows. Sizes are in mm.

   To add a photo: put the picture in img/ and add one line to PHOTOS.
   To correct a size read from a photo: change it in sizes.json and rebuild (see README.md).

   PARTS fields
     id    short name            n   shown name          k   "made" or "bought"
     m     meshes in parts.json  cut meshes used when the view is cut open
     main  mesh that the label points at (the first one if left out); alt = label used while that mesh is hidden
     c     colours by job        s   colour of the cut face       r   colours of the real thing
     ex    shift when taken apart                  v   best angle [around, up] in degrees
     lab   label importance (2 = always, 1 = if there is room)
     d     one sentence          f   facts               a   Amazon item number
     by    who made it, if neither "Made by us" nor "Bought" fits
     in    true if it is hidden inside: choosing it cuts the model open
     file  its STL and SCAD files in the repository, without the ending                      */

const PARTS = [
  // ---- the rig, from the stand down to the head ----
  { id: "cstand", n: "C-stand and boom", k: "bought", m: ["cstand", "cstand_foam"], c: ["#ccd4da", "#97a2ab"], r: ["#b9bdc1", "#26282b"], v: [-130, 8], lab: 1, a: "B0B258JVPW",
    d: "Steel stand on the floor. Its boom carries the stages above the head.", f: [["Model", "Lapgood, stainless steel"], ["Height", "About 1.7 m"], ["Sizes", "Read from photos"]] },
  { id: "grip", n: "Grip head", k: "bought", m: ["grip"], c: ["#c3ccd3"], r: ["#b9bdc1"], ex: [0, 0, 250], v: [-120, 16], lab: 1,
    d: "Clamps onto the boom and holds the whole stack of stages.", f: [["Belongs to", "The C-stand"], ["Sizes", "Read from photos"]] },
  { id: "plate", n: "Mount plate", k: "made", file: "transducer_mount/mount_plate", m: ["plate"], c: ["#86cfb8"], r: ["#2b2d30"], ex: [0, 0, 232], v: [-125, 38], lab: 2,
    d: "Fixes the stages to the stand.", f: [["Size", "45 × 40 × 12 mm"], ["Inserts", "Four M5 and one 1/4 inch"], ["Material", "PETG, as planned in the script"]] },
  { id: "stage_y", n: "Left–right stage", k: "bought", m: ["stage_y_body", "stage_y_slider", "stage_y_metal", "stage_y_knob"], c: ["#bcc5cc", "#aab5bd", "#e3e8eb", "#d3dade"], r: ["#2a2c2f", "#303235", "#c9ccd0", "#c79a3a"], ex: [0, 0, 212], v: [-120, 24], lab: 1,
    d: "Moves the transducer left and right, 35 mm each way.", f: [["Make", "Ganwei"], ["Size", "154 × 70 × 28 mm"]] },
  { id: "stage_x", n: "Head–foot stage", k: "bought", m: ["stage_x_body", "stage_x_slider", "stage_x_metal", "stage_x_knob"], c: ["#bcc5cc", "#aab5bd", "#e3e8eb", "#d3dade"], r: ["#2a2c2f", "#303235", "#c9ccd0", "#c79a3a"], ex: [0, 0, 184], v: [-120, 24], lab: 1,
    d: "Moves the transducer toward the head or the feet, 35 mm each way.", f: [["Make", "Ganwei"], ["Size", "154 × 70 × 28 mm"]] },
  { id: "hanger", n: "Hanging bracket", k: "made", file: "transducer_mount/hanging_bracket", m: ["hanger"], c: ["#1f9a80"], r: ["#2b2d30"], ex: [55, 0, 156], v: [28, 18], lab: 2,
    d: "Hangs the up–down stage below the two horizontal stages.", f: [["Size", "109 × 70 × 40 mm"], ["Material", "Not recorded"]] },
  { id: "stage_z", n: "Up–down stage", k: "bought", m: ["stage_z_body", "stage_z_slider", "stage_z_metal", "stage_z_knob"], c: ["#bcc5cc", "#aab5bd", "#e3e8eb", "#d3dade"], r: ["#2a2c2f", "#303235", "#c9ccd0", "#c79a3a"], ex: [18, 0, 150], v: [-140, 18], lab: 1,
    d: "Raises and lowers the transducer, 35 mm each way.", f: [["Make", "Ganwei"], ["Size", "154 × 70 × 28 mm"]] },
  { id: "bracket", n: "Goniometer bracket", k: "made", file: "transducer_mount/goniometer_bracket", m: ["bracket"], c: ["#4fc3a1"], r: ["#2b2d30"], ex: [-24, 0, 150], v: [-140, 24], lab: 2,
    d: "Carries the goniometer below the up–down stage.", f: [["Size", "85 × 76 × 65 mm"], ["Inserts", "Four M4, 50 mm apart"], ["Material", "PETG, as planned in the script"]] },
  { id: "gonio", n: "Two-axis goniometer", k: "bought", m: ["gonio", "gonio_knobs", "gonio_locks"], c: ["#bcc5cc", "#97a2ab", "#e3e8eb"], r: ["#2a2c2f", "#1f2123", "#c9ccd0"], ex: [0, 0, 134], v: [-140, 16], lab: 1,
    d: "Tilts the transducer in two directions, 20° each way.", f: [["Sizes", "Read from photos"]] },
  { id: "rotation", n: "Rotation stage", k: "bought", m: ["rotation", "rotation_knobs"], c: ["#aab5bd", "#e3e8eb"], r: ["#2a2c2f", "#c9ccd0"], ex: [0, 0, 122], v: [-140, 16], lab: 1,
    d: "Turns the transducer about its own axis, 180° each way.", f: [["Sizes", "Read from photos"]] },
  { id: "rotary", n: "Rotation adapter", k: "made", file: "transducer_mount/rotation_adapter", m: ["rotary"], c: ["#0f7f6b"], r: ["#2b2d30"], ex: [0, 0, 108], v: [-130, -28], lab: 2,
    d: "Joins the rotation stage to the threaded rod. Its tab shows the angle.", f: [["Size", "62 mm disc, 12 mm thick"], ["Material", "PETG"], ["Print", "0.2 mm layers, 6 walls, 50% infill"]] },
  { id: "rod", n: "Threaded rod", k: "bought", m: ["threaded_rod"], c: ["#cfd7dc"], r: ["#c3c6ca"], ex: [0, 0, 100], v: [-140, 14], lab: 1,
    d: "Links the stages to the transducer.", f: [["Thread", "1/4 inch"]] },
  { id: "joint", n: "Mini tripod adapter", k: "bought", m: ["joint", "thumb"], c: ["#85919b", "#a5b0b8"], r: ["#232527", "#2e3033"], ex: [0, 0, 92], v: [-150, 18], lab: 1, a: "B0C8LZ2D5M",
    d: "Small joint between the rod and the transducer base. Its thumb screw locks the tilt.", f: [["Make", "GEPULY"], ["Sizes", "Read from photos"]] },
  { id: "tracker_t", n: "Transducer tracker", k: "bought", m: ["wrench", "tracker_t", "tracker_t_balls"], main: "tracker_t", c: ["#b3bcc4", "#7a858f", "#f2f4f5"], r: ["#b5b9bd", "#5d6267", "#dcd9d2"], ex: [26, -34, 92], v: [-150, 12], lab: 1,
    d: "Tells the camera where the transducer is.", f: [["Make", "Brainsight"], ["Held by", "A 3 mm hex key in the transducer base"], ["Sizes", "Read from photos"]] },
  { id: "base", n: "Transducer base", k: "made", file: "transducer_mount/transducer_base", m: ["base", "base_screws"], c: ["#2e8ee6", "#e3e8eb"], r: ["#3f9fe8", "#c9ccd0"], ex: [0, 0, 80], v: [-150, 34], lab: 2,
    d: "Joins the transducer to the rod and carries its tracker.", f: [["Size", "89 × 82 × 28 mm"], ["Fixing", "Six screws on a 76 mm circle"], ["Material", "Not recorded"]] },
  { id: "transducer", n: "Ultrasound transducer", k: "bought", m: ["transducer", "cable"], alt: "Transducer cable", c: ["#94a1ad", "#a59c86"], r: ["#a6abb0", "#7b6b38"], ex: [0, 0, 60], v: [-140, -24], lab: 1,
    d: "Sends the ultrasound down through the water into the head.", f: [["Model", "Sonic Concepts H-115"], ["Opening", "64 mm"], ["Focal length", "63.2 mm"], ["Housing", "82 mm wide, drawn 25 mm high"]] },
  { id: "arm", n: "Friction arm", k: "bought", m: ["arm_tubes", "arm_metal"], c: ["#a9b4bc", "#e3e8eb"], r: ["#26282b", "#c9ccd0"], ex: [92, 0, 0], v: [-60, 18], lab: 1,
    d: "Holds the water chamber still, separate from the transducer. One wheel locks all its joints.", f: [["End of the arm", "5/8 inch (16 mm) light-stand stud, with a 3/8 inch thread inside"], ["Fixing", "Adapter screw in the end of the arm, carries the adapter plate"], ["Sizes", "Read from photos"]] },
  { id: "arm_adapter", n: "Arm adapter plate", k: "made", by: "Made for this rig, cut by CNC", m: ["arm_plate"], c: ["#f2b632"], r: ["#b9bdc1"], ex: [24, 0, 0], v: [40, 20], lab: 2,
    d: "Joins the friction arm to the water chamber. The flat end of the chamber handle is shaped to match it.", f: [["Size", "38 × 38 mm, about 6 mm thick"], ["Material", "Metal, cut by CNC"], ["Corner holes", "Four, 25 mm apart, for the bolts through the handle"], ["Middle hole", "1/4 inch thread, goes on the adapter screw"], ["Small holes", "Four, about 4 mm, around the middle hole"], ["Sizes", "Read from photos"]] },
  { id: "arm_screw", n: "Adapter screw", k: "bought", m: ["arm_screw"], c: ["#46545f"], r: ["#8b9095"], ex: [50, 0, 0], v: [-130, 18], lab: 1,
    d: "Small stepped screw between the friction arm and the adapter plate. The thick half sits in the end of the arm, the plate turns onto the thin half.", f: [["In the arm", "3/8 inch thread"], ["In the plate", "1/4 inch thread, sticks out about 8.5 mm"], ["Sold as", "3/8 to 1/4 inch male to male thread adapter"], ["Sizes", "Read from a photo. The half inside the arm is not visible, its length is assumed"]] },
  { id: "handle_bolts", n: "Handle bolts", k: "bought", m: ["handle_bolts"], c: ["#7a858f"], r: ["#232527"], ex: [-36, 0, 0], v: [-140, 18], lab: 1,
    d: "Go through the chamber handle into the arm adapter plate.", f: [["Number", "Four, 25 mm apart"], ["Sizes", "Read from photos"]] },
  { id: "chamber", n: "Water chamber", k: "made", file: "water_chamber/water_chamber", m: ["chamber"], cut: ["chamber_cut", "chamber_sec"], c: ["#a5d4ee"], s: "#4f9bca", r: ["#eeece6"], ex: [0, 0, 0], v: [-128, 26], lab: 2,
    d: "Holds the water between the transducer and the forehead.", f: [["Size", "172 × 257 × 101 mm"], ["Opening", "150 mm"], ["Rim height", "96 mm"], ["Handle", "Flat end, 40 × 40 mm, made to fit the arm adapter plate"], ["Material", "PETG"], ["Print", "0.2 mm layers, 6 walls, 50% infill"]] },
  { id: "water", n: "Water", k: "bought", by: "Filled in for each session", m: ["water"], cut: ["water_cut", "water_sec"], c: ["#5fb2e8"], s: "#7cc3ee", r: ["#8fc4e4"], ex: [0, 0, 0], v: [-138, 20], lab: 1, o: 0.32, in: true, at: [-0.5, -58, 40],
    d: "Degassed water, drawn at 800 mL. That just covers the transducer.", f: [["Amount", "About 800 mL"], ["Filled to the rim", "About 1.4 L"]] },
  { id: "film", n: "Film", k: "bought", m: ["film"], cut: ["film_cut", "film_sec"], c: ["#f4c45f"], s: "#e79a1f", r: ["#eeece6"], ex: [0, 0, -34], v: [-138, 28], lab: 1, in: true,
    d: "Thin sheet that keeps the water in and lets the ultrasound through.", f: [["Material", "TPU, 0.1 mm thick"], ["Drawn", "Thicker than it is, so that it can be seen"]] },
  { id: "orings", n: "O-rings", k: "bought", m: ["orings"], cut: ["orings_cut", "orings_sec"], c: ["#46545f"], s: "#2f3a43", r: ["#232527"], ex: [0, 0, -56], v: [-138, 30], lab: 1, in: true, a: "B07GXDYL33",
    d: "Two rubber rings press the film into the grooves around the chamber.", f: [["Drawn", "3 mm thick"], ["Grooves", "4 mm wide, 4 and 11.5 mm above the bottom edge"]] },
  { id: "gasket", n: "Gasket", k: "made", file: "water_chamber/gasket", m: ["gasket"], cut: ["gasket_cut", "gasket_sec"], c: ["#ff8036"], s: "#dd5d10", r: ["#8b9095"], ex: [0, 0, -68], v: [-138, 34], lab: 2, in: true,
    d: "Soft ring that seals the film against the bottom edge of the chamber.", f: [["Size", "164 mm wide, 1.6 mm thick"], ["Material", "Neoprene rubber sheet, 1/16 inch thick"], ["Cut", "Outer circle 163.7 mm, inner circle 151 mm"], ["Or print it", "TPU, 0.2 mm layers, 6 walls, 50% infill"]], a: "B0BKQRN7S6" },
  { id: "collar", n: "Collar", k: "made", file: "water_chamber/collar", m: ["collar", "collar_screws"], cut: ["collar_cut", "collar_sec", "collar_screws_cut", "collar_screws_sec"], c: ["#1f669f", "#e3e8eb"], s: "#154a75", r: ["#26282b", "#c9b37a"], ex: [0, 0, -100], v: [-138, 30], lab: 2,
    d: "Clamps the film and the gasket onto the chamber.", f: [["Size", "185 mm wide, 31 mm high"], ["Fixing", "Eight M3 screws"], ["Material", "PETG"], ["Print", "0.2 mm layers, 6 walls, 50% infill"]] },
  { id: "mount", n: "Hinged tracker mount", k: "made", file: "head_tracker/hinged_tracker_mount", m: ["mount"], solo: ["mount_flat"], c: ["#8a66d6"], r: ["#3f9fe8"], ex: [-16, -44, -128], v: [-70, 46], lab: 2,
    d: "Three round pads stick to the head and hold the head tracker. The hinges follow its curve.", f: [["Size", "103 × 49 × 9 mm"], ["Pads", "27 mm wide"], ["Hinges", "Printed in place"], ["Material", "Not recorded"]] },
  { id: "tracker_h", n: "Head tracker", k: "bought", m: ["head_stem", "tracker_h", "tracker_h_balls"], main: "tracker_h", c: ["#b3bcc4", "#7a858f", "#f2f4f5"], r: ["#b5b9bd", "#5d6267", "#dcd9d2"], ex: [-26, -84, -128], v: [-140, 10], lab: 1,
    d: "Tells the camera where the head is.", f: [["Make", "Brainsight"], ["Held by", "The hinged tracker mount"], ["Sizes", "Read from photos"]] },
  { id: "head", n: "Head phantom", k: "made", m: ["head"], c: ["#f0e9dc"], r: ["#ece8dd"], ex: [0, 0, -130], v: [-138, 12], lab: 2,
    d: "Printed head for testing the set-up. The shape follows the scan, with a plain face.", f: [["Material", "PLA"], ["Print", "0.2 mm layers, 2 walls, 5% infill"]] },
  { id: "chin", n: "Chin holder", k: "bought", m: ["chin_cup", "chin_post", "chin_bracket", "chin_wheel", "chin_knob"], c: ["#f0e2bf", "#e3e8eb", "#7a858f", "#c3ccd3", "#66717b"], r: ["#efe3c4", "#cfd2d5", "#232527", "#9a9fa3", "#1f2123"], ex: [-70, 0, -150], v: [-150, 24], lab: 1,
    d: "Supports the chin, so that the head stays still.", f: [["Cup", "About 84 mm wide"], ["Sizes", "Read from photos"]] },
  { id: "chin_arm", n: "Chin arm", k: "bought", m: ["chin_arm", "chin_steel"], c: ["#97a2ab", "#e3e8eb"], r: ["#26282b", "#cfd2d5"], v: [-150, 20], lab: 1,
    d: "Jointed arm between the frame and the chin holder.", f: [["Make", "Manfrotto"], ["Sizes", "Read from photos"]] },
  { id: "frame", n: "Aluminium frame", k: "made", m: ["frame_al", "frame_plates", "frame_black", "frame_grey", "frame_corner", "frame_zinc"], c: ["#d9e0e4", "#c3ccd3", "#66717b", "#b1bcc5", "#8b98a4", "#aab5bd"], r: ["#cdd0d2", "#bfc3c5", "#1f2123", "#a3a7aa", "#74818b", "#a7abad"], v: [162, 14], lab: 2,
    d: "Stands against the wall. The upper beam holds the water chamber, the forward arm holds the chin rest.", f: [["Built from", "Bought aluminium profile"], ["Height", "110 cm"], ["Upper beam", "50 cm"], ["Forward arm", "44 cm"], ["Legs on the floor", "41 cm into the room, 37 cm to each side"], ["Profile", "38 × 76 mm (1.5 × 3 inch)"], ["Sizes", "Lengths measured on the frame. The joint is read from close-up photos"]] },
  { id: "clamps", n: "Frame clamps", k: "bought", m: ["clamp_al", "clamp_pad", "clamp_steel", "clamp_black"], c: ["#c3ccd3", "#f2f4f5", "#e3e8eb", "#7a858f"], r: ["#cfd2d5", "#f2f2f0", "#d5d8db", "#232527"], v: [-120, 20], lab: 1,
    d: "Two clamps slide along the beams and carry the arms. Turning the T-shaped knob locks them.", f: [["Size", "About 70 × 70 × 64 mm, without the knob"], ["Lined with", "White plastic pads"], ["Sizes", "Read from photos"]] },
  { id: "cushion", n: "Head cushion", k: "bought", m: ["cushion"], c: ["#d6e0e7"], r: ["#2f6fe0"], v: [-138, 20], lab: 1,
    d: "Foam block with a dip for the head and a flap on each side.", f: [["Size", "About 36 × 17 × 18 cm"], ["Sizes", "Read from photos"]] },
  { id: "knee", n: "Knee cushion", k: "bought", m: ["knee", "knee_side"], c: ["#cfdbe3", "#b4c1cb"], r: ["#ece6d6", "#aba49b"], v: [150, 20], lab: 1,
    d: "Foam wedge under the knees, so that the legs rest slightly bent. Its thin end points to the feet.", f: [["Size", "About 50 × 70 × 18 cm"], ["Rests on", "The back rest and the support roll"], ["Sizes", "Read from photos"]] },
  { id: "roll", n: "Support roll", k: "bought", m: ["roll"], c: ["#e0e6ea"], r: ["#a9a49c"], v: [128, 14], lab: 1, a: "B0F83C1BTL",
    d: "Half-round foam roll that came with the back rest. It lies on the table under the thin end of the knee cushion and keeps it level with the back rest.", f: [["Model", "Leg rest of the VEVOR electric backrest"], ["Size", "About 50 × 12 × 5.5 cm"], ["Sizes", "Read from the maker's picture and checked in our photo"]] },
  { id: "bed", n: "Adjustable back rest", k: "bought", m: ["bed", "bed_under", "bed_rod", "strap"], c: ["#e6eaed", "#8d98a2", "#dfe5e9", "#c5d0d9"], r: ["#a9a49c", "#2e3033", "#cdd0d3", "#1f49b5"], v: [150, 14], lab: 1, a: "B0F83C1BTL",
    d: "Motorised back rest that lies on the massage table. A strap holds the head cushion on it.", f: [["Model", "VEVOR electric backrest"], ["Size", "119 × 75 cm"], ["Steel base", "About 79 × 65 cm, read from photos"], ["Tilt", "27° in the photos"], ["Drawn simply", "The motor and its lifting rod"]] },
  { id: "table", n: "Massage table", k: "bought", m: ["table_pad", "table_legs", "table_black"], c: ["#97a2ab", "#e3e8eb", "#7a858f"], r: ["#1f2024", "#d3d6d9", "#26272a"], v: [150, 16], lab: 1, a: "B0DF6X7QBN",
    d: "Folding table that carries the back rest, the knee cushion and the foot pad.", f: [["Make", "HENGJIANYI, aluminium, folds in two"], ["Size", "About 185 × 60 cm"], ["Height", "About 57 cm"], ["Sizes", "Read from photos"]] },
  { id: "foot_pad", n: "Foot pad", k: "bought", by: "Origin not recorded", m: ["foot_pad"], c: ["#ece6d8"], r: ["#ecdcc0"], v: [150, 24], lab: 1,
    d: "Flat, padded plate for the feet. It lies loose on the foot end of the massage table.", f: [["Size", "About 30 × 60 cm, 2.5 cm thick"], ["Cover", "Cream, looks like artificial leather"], ["Sizes", "Read from a photo"]] },
  { id: "camera", n: "Tracking camera", k: "bought", m: ["cam_body", "cam_black", "cam_glass", "cam_mount", "cam_stand"], c: ["#e3e8eb", "#7a858f", "#46545f", "#97a2ab", "#ccd4da"], r: ["#e7e3d8", "#26282b", "#101214", "#232527", "#c3c7cb"], v: [-20, 10], lab: 1,
    d: "Watches the shiny balls on both trackers and works out where they are.", f: [["Model", "NDI Polaris Hybrid Position Sensor"], ["Distance", "About 1.1 m from the trackers in the photo"], ["Sizes", "Approximate"]] },

  // ---- calibration ----
  { id: "cal_holder", n: "Calibration holder", k: "made", file: "calibration/calibration_holder", set: "tools", m: ["cal_holder"], solo: ["holder"], c: ["#ea6a55"], r: ["#b9bdc1"], ex: [0, 0, 0], v: [-38, 22], lab: 2,
    d: "Keeps the transducer at a fixed height, 51.7 mm above the middle post of the fixture.", f: [["Size", "96 × 95 × 89 mm"], ["Material", "Not recorded"]] },
  { id: "cal_fix", n: "T-shaped fixture", k: "bought", by: "Not made by us", set: "tools", m: ["tfix_plate", "tfix_posts"], c: ["#d3dade", "#e3e8eb"], r: ["#c7ced4", "#dde2e6"], ex: [0, 0, -50], v: [-38, 26], lab: 1,
    d: "Metal plate with three posts that locate the holder.", f: [["Plate", "152 × 203 × 13 mm"]] },
  { id: "cal_td", n: "Transducer", k: "bought", set: "tools", m: ["cal_transducer"], c: ["#94a1ad"], r: ["#a6abb0"], ex: [0, 0, 50], v: [-38, 22], lab: 1,
    d: "The same transducer as on the rig.", f: [["Model", "Sonic Concepts H-115"]] },
  { id: "cal_bs", n: "Transducer base", k: "made", file: "transducer_mount/transducer_base", set: "tools", m: ["cal_base", "cal_base_screws"], c: ["#2e8ee6", "#e3e8eb"], r: ["#3f9fe8", "#c9ccd0"], ex: [0, 0, 80], v: [-38, 30], lab: 1,
    d: "The same base as on the rig.", f: [["Size", "89 × 82 × 28 mm"]] }
];

const STACK = ["plate", "stage_y", "stage_x", "hanger", "stage_z", "bracket", "gonio", "rotation", "rotary", "rod", "joint", "base", "transducer"];
const SEAL = ["chamber", "water", "film", "orings", "gasket", "collar"];
const RIG = ["grip", ...STACK, "tracker_t", "arm", "arm_adapter", "arm_screw", "handle_bolts", ...SEAL, "mount", "tracker_h", "head", "chin"];

/* The tabs above the model; the page opens with the first one. v = angle, side = angle of the "Side" button if not -90,
   apart = can be taken apart, cut = starts cut open, lab = only these parts get a label, loose = meshes that may run off the edge of the picture */
const TABS = [
  { id: "setup", n: "Complete set-up", parts: ["cstand", "frame", "clamps", "chin_arm", "cushion", "bed", "knee", "roll", "foot_pad", "table", "camera", ...RIG], v: [150, 16], side: 90,
    lab: ["cstand", "frame", "arm", "chin_arm", "chin", "cushion", "bed", "knee", "roll", "foot_pad", "table", "camera", "chamber", "head", "stage_z", "tracker_t", "tracker_h"] },
  { id: "support", n: "Bed and cushions", parts: ["cushion", "bed", "knee", "roll", "foot_pad", "table"], v: [104, 15], side: 90 },
  { id: "rig", n: "Rig close up", parts: RIG, v: [-138, 12], apart: true },
  { id: "chamber", n: "Water chamber", parts: ["joint", "base", "transducer", ...SEAL, "head"], v: [-148, 18], apart: true, cut: true, off: ["head"] },
  { id: "stages", n: "Stages and brackets", parts: STACK, v: [-140, 16], apart: true },
  { id: "tracking", n: "Trackers and camera", parts: ["camera", "tracker_t", "tracker_h", "mount", "head", "joint", "base", "transducer"], v: [-15, 12], loose: ["cam_stand"] },
  { id: "calibration", n: "Calibration", parts: ["cal_holder", "cal_fix", "cal_td", "cal_bs"], v: [-38, 20], apart: true }
];

const PHOTOS = [
  { src: "img/rig-front.jpg", w: 1125, h: 1500, t: "The rig on the head phantom", p: "chamber" },
  { src: "img/knee-cushion.jpg", w: 1200, h: 935, t: "The bed: back rest and knee cushion on the massage table", p: "knee" },
  { src: "img/foot-end.jpg", w: 1200, h: 716, t: "The foot end: support roll under the knee cushion, and the foot pad", p: "roll" },
  { src: "img/rig-above.jpg", w: 1300, h: 949, t: "Looking into the water chamber", p: "base" },
  { src: "img/rig-side.jpg", w: 657, h: 1200, t: "The stages from the side", p: "hanger" },
  { src: "img/frame.jpg", w: 905, h: 1200, t: "The aluminium frame against the wall", p: "frame" },
  { src: "img/frame-joint.jpg", w: 1200, h: 911, t: "Where the two beams meet the column", p: "frame" },
  { src: "img/friction-arm.jpg", w: 1119, h: 1200, t: "Friction arm for the water chamber", p: "arm" },
  { src: "img/frame-clamp.jpg", w: 1200, h: 1058, t: "Clamp at the end of the forward beam", p: "clamps" },
  { src: "img/chin-cup.jpg", w: 1030, h: 1030, t: "Chin holder", p: "chin" },
  { src: "img/camera.jpg", w: 580, h: 640, t: "Tracking camera on its stand", p: "camera" }
];

const BOUGHT = [
  { n: "Ultrasound transducer", w: "Sonic Concepts H-115", p: "transducer" },
  { n: "Three linear stages", w: "Ganwei, 70 mm travel", p: "stage_z" },
  { n: "Tracking camera", w: "NDI Polaris Hybrid Position Sensor", p: "camera" },
  { n: "Two trackers", w: "Brainsight", p: "tracker_t" },
  { n: "C-stand", w: "Lapgood, stainless steel", a: "B0B258JVPW", p: "cstand" },
  { n: "Massage table", w: "HENGJIANYI, aluminium, folds in two", a: "B0DF6X7QBN", p: "table" },
  { n: "Adjustable back rest", w: "VEVOR electric backrest, with the half-round foam roll", a: "B0F83C1BTL", p: "bed" },
  { n: "Knee cushion", w: "Foam wedge, about 50 × 70 × 18 cm", p: "knee" },
  { n: "Mini tripod adapter", w: "GEPULY", a: "B0C8LZ2D5M", p: "joint" },
  { n: "O-rings", w: "Hold the film in its grooves", a: "B07GXDYL33", p: "orings" },
  { n: "Adapter screw", w: "3/8 to 1/4 inch, male thread on both ends", p: "arm_screw" },
  { n: "Neoprene rubber sheet", w: "1/16 inch thick, cut to make the gasket", a: "B0BKQRN7S6", p: "gasket" },
  { n: "Stickers", w: "For the head tracker mount", a: "B0FH5QZ61N", p: "mount" },
  { n: "Chin arm", w: "Manfrotto", p: "chin_arm" },
  { n: "Aluminium profile", w: "1.5 × 3 inch and 1.5 × 1.5 inch", p: "frame" }
];
const UNNAMED = [];

/* Where the STL and SCAD files are, and the groups of printed parts further down the page */
const REPO = "https://github.com/cantonsir/ultrasound-rig";
const GROUPS = [
  { n: "Hold the water", d: "A chamber on the forehead, closed by a thin film.", ids: ["chamber", "collar", "gasket", "arm_adapter"] },
  { n: "Aim the transducer", d: "Brackets and adapters that join the bought stages and carry the transducer.", ids: ["plate", "hanger", "bracket", "rotary", "base"] },
  { n: "Support, track and test", d: "The aluminium frame, the head tracker mount, the test head and the holder for output measurements.", ids: ["mount", "cal_holder", "head", "frame"] }
];
