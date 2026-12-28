// Transducer base
// Screws onto the back of the transducer (Sonic Concepts H-115). Two prongs take a
// GoPro-style joint, and a small boss holds the 3 mm hex key that carries the tracker.
//
// Print: flat side on the bed, prongs up. Units: mm

/* [Plate] */
plate_d = 82;      // same as the transducer housing
plate_t = 5;

/* [Six screws into the transducer] */
screw_count    = 6;
screw_circle_d = 76.36;
screw_d        = 3.7;    // M3 with some play

/* [GoPro-style prongs] */
prong_w   = 3.1;
prong_gap = 3.2;
prong_l   = 15;
pin_z     = 15;    // height of the pin above the plate
pin_d     = 5.2;

/* [Tracker boss] */
key_d       = 3.3;  // hole for the 3 mm hex key
boss_wall   = 3;
set_screw_d = 3.2;
set_screw_l = 5;

/* [Block to hold the base with pliers] */
grip = [18, 4, 15];
grip_x = 26;

$fn = 150;

transducer_base();

module transducer_base() {
    boss_w = key_d + 2 * boss_wall;
    boss_r = plate_d / 2 + boss_w / 2 - 2;   // distance from the middle to the hex key
    difference() {
        union() {
            cylinder(h = plate_t, d = plate_d);

            for (s = [-1, 1]) translate([0, s * (prong_gap + prong_w) / 2, plate_t]) hull() {
                cube([prong_l, prong_w, 0.1], center = true);
                translate([0, 0, pin_z]) rotate([90, 0, 0]) cylinder(h = prong_w, d = prong_l, center = true);
            }

            rotate([0, 0, 90]) translate([boss_r, 0, plate_t / 2]) hull() {
                cylinder(h = plate_t, d = boss_w, center = true);
                translate([-boss_w / 2, 0, 0]) cube([0.1, boss_w + 2, plate_t], center = true);
            }

            translate([grip_x, 0, plate_t + 5]) cube(grip, center = true);
        }

        for (i = [0 : screw_count - 1])
            rotate([0, 0, i * 360 / screw_count + 30]) translate([screw_circle_d / 2, 0, -1])
                cylinder(h = plate_t + 2, d = screw_d);

        translate([0, 0, plate_t + pin_z]) rotate([90, 0, 0]) cylinder(h = 30, d = pin_d, center = true);

        rotate([0, 0, 90]) translate([boss_r, 0, 0]) {
            translate([0, 0, -1]) cylinder(h = plate_t + 2, d = key_d);
            translate([boss_w / 2 + 1, 0, plate_t / 2]) rotate([0, -90, 0]) cylinder(h = set_screw_l + 1, d = set_screw_d);
        }
    }
}
