// Gasket
// Soft ring between the film and the collar.
//
// Print: TPU, 0.2 mm layers, 6 walls, 50% infill. Units: mm

include <chamber_sizes.scad>

gasket_od = 163.7;
gasket_id = opening_d + 1;

difference() {
    cylinder(h = gasket_t, d = gasket_od);
    translate([0, 0, -0.1]) cylinder(h = gasket_t + 0.2, d = gasket_id);
}
