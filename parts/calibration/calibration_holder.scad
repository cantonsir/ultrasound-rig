// Calibration holder
// Keeps the transducer face at a fixed height above the middle post of the T-shaped
// metal fixture, so that its output can be measured.
//
// Units: mm

/* [Fit] */
focus_gap      = 51.74;   // post tip to transducer face
middle_post_d  = 8.3;     // hole for the middle post, which sets the position
outer_post_d   = 8.35;    // slots for the two outer posts
slot_play      = 2;       // the slots allow this much either way

/* [Holder] */
foot_d      = 26;
top_d       = 96;
cup_d       = 83.2;       // the transducer housing is 82 mm wide
cup_h       = 16;
wall        = 6;
opening_d   = 66;
window_d    = 35;         // holes at the sides, to look in
cable_slot  = 14;
screw_d     = 3.2;        // M3 screws that hold the transducer
cable_angle = 270;

/* [Metal fixture that it stands on] */
post_h    = 31.7;    // height of the posts, with the pointed tip
post_step = 20;      // distance between the three posts
foot_z    = 10.5;    // the holder rests on the flanges, this far above the plate

$fn = 150;

shelf_h = post_h + focus_gap - foot_z;   // underside of the holder to the transducer face

calibration_holder();

module foot(d, h) hull() for (y = [-1, 1] * post_step) translate([0, y, 0]) cylinder(h = h, d = d);

module calibration_holder() {
    difference() {
        hull() {
            foot(foot_d, 2);
            translate([0, 0, shelf_h + cup_h - 1]) cylinder(h = 1, d = top_d);
        }
        translate([0, 0, shelf_h]) cylinder(h = cup_h + 5, d = cup_d);       // cup for the transducer
        hull() {                                                              // hollow inside
            translate([0, 0, 10]) foot(foot_d - 2 * wall, 0.1);
            translate([0, 0, shelf_h + 0.1]) cylinder(h = 0.1, d = opening_d);
        }
        post_holes();
        rotate([0, 0, cable_angle]) translate([cup_d / 2 - 6, -cable_slot / 2, shelf_h + 2])
            cube([20, cable_slot, cup_h + 5]);
        for (a = [90, 180, 270]) rotate([90, 0, cable_angle + a]) translate([0, shelf_h + cup_h / 2, 0])
            cylinder(h = top_d + 10, d = screw_d, center = true);
        translate([0, 0, shelf_h / 2 + 2]) rotate([0, 90, 0]) cylinder(h = 150, d = window_d, center = true);
    }
}

module post_holes() {
    h = post_h - foot_z + 2;
    translate([0, 0, -1]) {
        cylinder(h = h, d = middle_post_d);
        for (y = [-1, 1] * post_step) hull() for (s = [-1, 1] * slot_play)
            translate([0, y + s, 0]) cylinder(h = h, d = outer_post_d);
    }
}
