// Water chamber
// Holds the water between the transducer and the forehead. A thin film closes the
// bottom. Two O-rings press the film into the grooves, and the collar clamps it.
//
// Print: PETG, 0.2 mm layers, 6 walls, 50% infill. Units: mm

include <chamber_sizes.scad>

/* [Chamber] */
body_h = 40;    // height above the ring
top_h  = 30;    // uppermost part, level with the handle

/* [O-ring grooves, for 3 mm rings] */
groove_r     = 2.0;           // groove radius
groove_z     = [4.0, 11.5];   // height of each groove
groove_inset = 0.9;           // how far the groove centre lies inside the wall

/* [V-shaped groove for the collar screws] */
v_depth  = 4.0;
v_height = 4.2;

/* [Handle] */
// The flat end matches the CNC-cut adapter plate on the friction arm.
// Four bolts go through the outer holes into that plate.
root_w       = 35;   // width where the handle meets the chamber
handle_t     = 6;    // thickness of the plate
stem_l       = 40;   // length of the narrow part
stem_h       = 30;
flare_l      = 10;   // length over which it widens
pad_l        = 40;   // plate with the five holes
pad_h        = 40;
pad_corner_r = 4;
hole_spacing = 25;
hole_d       = 6.6;  // clearance for M6 or 1/4 inch bolts

rim_z    = seal_h + step_h + body_h + top_h;   // height of the rim
handle_z = rim_z - 15;                         // middle of the handle

water_chamber();

// ---------- parts ----------
module water_chamber() {
    difference() {
        union() {
            cylinder(h = seal_h, d = body_d);
            translate([0, 0, seal_h]) cylinder(h = 2.5, d1 = body_d, d2 = ring_d);
            translate([0, 0, seal_h + 2.5]) cylinder(h = step_h - 2.5, d = ring_d);
            translate([0, 0, seal_h + step_h]) cylinder(h = body_h + top_h, d = body_d);
            handle();
        }
        translate([0, 0, -1]) cylinder(h = rim_z + 2, d = opening_d);

        for (z = groove_z) o_ring_groove(z);
        screw_groove();
        handle_holes();
    }
}

// Each groove is 1 mm taller than round, so the rubber has room when it is pressed.
module o_ring_groove(z) {
    translate([0, 0, z]) rotate_extrude() translate([body_d / 2 - groove_inset, 0]) hull() {
        translate([0,  0.5]) circle(r = groove_r);
        translate([0, -0.5]) circle(r = groove_r);
    }
}

// The slope of this groove pulls the collar upwards when the screws are tightened.
module screw_groove() {
    rotate_extrude() translate([ring_d / 2, seal_h + step_h / 2 + v_offset])
        polygon([[0.1, v_height / 2], [-v_depth, 0], [0.1, -v_height / 2]]);
}

y_root  = body_d / 2 - 4;               // starts inside the wall
y_stem  = body_d / 2 + stem_l;
y_pad   = y_stem + flare_l;
y_end   = y_pad + pad_l;

module slice(w, y, h, z = handle_z) translate([0, y, z]) cube([w, 0.1, h], center = true);

module handle() {
    hull() { slice(root_w, y_root, stem_h);  slice(handle_t, y_stem, stem_h); }
    hull() { slice(handle_t, y_stem, stem_h); slice(handle_t, y_pad, pad_h); }
    hull() {
        slice(handle_t, y_pad, pad_h);
        for (s = [-1, 1])
            translate([0, y_end - pad_corner_r, handle_z + s * (pad_h / 2 - pad_corner_r)])
                rotate([0, 90, 0]) cylinder(h = handle_t, r = pad_corner_r, center = true);
    }
    // rib below the handle
    hull() {
        slice(root_w, y_root, 0.1, handle_z - stem_h / 2);
        slice(handle_t, y_stem, 0.1, handle_z - stem_h / 2);
        translate([0, body_d / 2 - 4, seal_h + step_h + body_h / 3]) cube([6, 2, 0.1], center = true);
    }
}

module handle_holes() {
    s = hole_spacing / 2;
    for (p = [[-s, -s], [-s, s], [s, -s], [s, s], [0, 0]])
        translate([0, y_pad + pad_l / 2 + p[0], handle_z + p[1]])
            rotate([0, 90, 0]) cylinder(h = handle_t + 10, d = hole_d, center = true);
}
