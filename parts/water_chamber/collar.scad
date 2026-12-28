// Collar
// Slides over the chamber from below and clamps the film and the gasket. Eight M3 screws
// press into the V-shaped groove of the chamber, which pulls the collar tight.
//
// Print: PETG, 0.2 mm layers, 6 walls, 50% infill. Turn it over in the slicer, wide side
// on the bed, so that it needs fewer supports. Units: mm

include <chamber_sizes.scad>

/* [Collar] */
collar_gap     = 0.9;   // gap between collar and chamber, on each side
collar_wall    = 4.5;   // wall of the lower part
flange_h       = 10;    // upper ring with the screws
flange_wall    = 6;
screw_count    = 8;
screw_d        = 3.2;   // M3 clearance
insert_d       = 4.2;   // M3 heat-set insert
insert_depth   = 4.0;
gasket_squeeze = 0.5;   // how much the gasket is pressed together

collar_id  = body_d + 2 * collar_gap;
flange_id  = ring_d + 0.6;
flange_od  = flange_id + 2 * flange_wall;
screw_z    = seal_h + step_h / 2 + stack_t + v_offset - gasket_squeeze;
collar_low = -3 + gasket_squeeze;   // underside of the collar

translate([0, 0, -collar_low]) collar();

module collar() {
    drop = 1.2;   // extra room, so that the slopes never touch
    difference() {
        union() {
            translate([0, 0, collar_low])
                cylinder(h = screw_z - flange_h / 2 - 4 - collar_low, d = collar_id + 2 * collar_wall);
            translate([0, 0, screw_z - flange_h / 2 - 4])
                cylinder(h = 4, d1 = collar_id + 2 * collar_wall, d2 = flange_od);
            translate([0, 0, screw_z - flange_h / 2]) cylinder(h = flange_h, d = flange_od);
        }
        translate([0, 0, -4]) cylinder(h = 4.01 + gasket_squeeze, d = opening_d);
        translate([0, 0, gasket_squeeze]) cylinder(h = stack_t + seal_h - drop - gasket_squeeze, d = collar_id);
        translate([0, 0, stack_t + seal_h - drop]) cylinder(h = 2, d1 = collar_id, d2 = flange_id);
        translate([0, 0, stack_t + seal_h - drop + 1.99]) cylinder(h = 20 + drop, d = flange_id);

        for (i = [0 : screw_count - 1])
            rotate([0, 0, i * 360 / screw_count]) translate([0, 0, screw_z]) rotate([0, 90, 0]) screw_hole();
    }
}

module screw_hole() {
    cylinder(h = flange_od + 10, d = screw_d, center = true);
    translate([0, 0, flange_od / 2 - insert_depth]) cylinder(h = insert_depth + 1.01, d = insert_d);
    translate([0, 0, flange_od / 2 - 0.5]) cylinder(h = 1.01, d1 = insert_d, d2 = insert_d + 1);
}
