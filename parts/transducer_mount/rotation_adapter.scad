// Rotation adapter
// Joins the rotation stage to the 1/4 inch threaded rod. The tab shows the angle.
//
// The original script was not kept. This one was rebuilt from the printed STL file
// and gives the same part.
//
// Print: PETG, 0.2 mm layers, 6 walls, 50% infill. Units: mm

disc_d = 62;
disc_t = 12;

/* [Tab] */
tab_w     = 14;    // width at the disc
tab_reach = 40;    // centre of the disc to centre of the tip
tab_tip_r = 3;
tab_angle = 45;

/* [Four M4 screws into the rotation stage] */
screw_circle_d = 50;
screw_d        = 4.5;
head_d         = 8.2;
head_depth     = 4.5;

/* [1/4 inch insert in the middle] */
rod_hole_d   = 6.8;
insert_d     = 7.4;
insert_depth = 8.5;

$fn = 64;

translate([0, 0, disc_t / 2]) rotation_adapter();

module rotation_adapter() {
    top = disc_t / 2;
    difference() {
        union() {
            cylinder(h = disc_t, d = disc_d, center = true);
            rotate([0, 0, tab_angle]) hull() {
                translate([0, -tab_w / 2, -top]) cube([disc_d / 2, tab_w, disc_t]);
                translate([tab_reach, 0, 0]) cylinder(h = disc_t, r = tab_tip_r, center = true);
            }
        }
        cylinder(h = disc_t + 2, d = rod_hole_d, center = true);
        translate([0, 0, top - insert_depth]) cylinder(h = insert_depth + 1, d = insert_d);

        for (a = [0 : 90 : 270]) rotate([0, 0, a]) translate([screw_circle_d / 2, 0, 0]) {
            cylinder(h = disc_t + 2, d = screw_d, center = true, $fn = 32);
            translate([0, 0, top - head_depth]) cylinder(h = head_depth + 1, d = head_d, $fn = 32);
        }
    }
}
