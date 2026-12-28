// Mount plate
// Fixes the stack of stages to the stand. Four M5 inserts go in from above and one
// 1/4 inch insert from below.
//
// Print: PETG. Units: mm

size     = [40, 45];
plate_t  = 12;
corner_r = 3;

m5_hole_d      = 5.5;
m5_insert      = [6.5, 6.5];   // diameter, depth
quarter_hole_d = 6.8;
quarter_insert = [7.4, 8.5];   // diameter, depth

$fn = 64;

translate([0, 0, plate_t / 2]) mount_plate();

module hole(d, h) cylinder(h = h, d = d, center = true, $fn = 32);

module mount_plate() {
    difference() {
        hull() for (x = [-1, 1], y = [-1, 1])
            translate([x * (size[0] / 2 - corner_r), y * (size[1] / 2 - corner_r), 0])
                cylinder(h = plate_t, r = corner_r, center = true, $fn = 32);

        for (x = [-12, 12], y = [-15, 15]) translate([x, y, 0]) {
            hole(m5_hole_d, plate_t + 2);
            translate([0, 0, plate_t / 2 - m5_insert[1] / 2 + 0.01]) hole(m5_insert[0], m5_insert[1]);
        }
        cylinder(h = plate_t + 2, d = quarter_hole_d, center = true);
        translate([0, 0, -plate_t / 2 + quarter_insert[1] / 2 - 0.01])
            cylinder(h = quarter_insert[1], d = quarter_insert[0], center = true);
    }
}
