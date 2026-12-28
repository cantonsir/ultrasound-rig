// Shared shape of the hanging bracket and the goniometer bracket. Units: mm

plate_t   = 12;    // thickness of both plates
rib_t     = 8;     // thickness of the side ribs
fillet_r  = 6;     // rounded inner corner, so that it does not crack
m5_hole_d = 5.5;   // M5 clearance

module hole(d, h) cylinder(h = h, d = d, center = true, $fn = 32);

// Angle bracket with two side ribs.
//   short plate: M5 screws into the slider of a stage, heads sunk in
//   long plate:  heat-set inserts [x, y] for the next part
module angle_bracket(width, height, reach, screw_rows, head_d, inserts, insert, through_d) {
    top = height / 2;
    head_depth = 6;
    difference() {
        union() {
            translate([plate_t / 2, 0, 0]) cube([plate_t, width, height], center = true);
            translate([reach / 2, 0, top - plate_t / 2]) cube([reach, width, plate_t], center = true);

            for (y = [-1, 1] * (width - rib_t) / 2) hull()
                for (p = [[plate_t, top - plate_t], [plate_t, -top], [reach, top - plate_t]])
                    translate([p[0], y, p[1]]) cube([0.1, rib_t, 0.1], center = true);

            translate([plate_t + fillet_r / 2, 0, top - plate_t - fillet_r / 2]) difference() {
                cube([fillet_r, width, fillet_r], center = true);
                translate([fillet_r / 2, 0, -fillet_r / 2]) rotate([90, 0, 0])
                    cylinder(r = fillet_r, h = width + 2, center = true, $fn = 64);
            }
        }
        for (z = screw_rows, y = [-12, 12]) translate([0, y, z - 6]) rotate([0, 90, 0]) {
            translate([0, 0, plate_t / 2]) hole(m5_hole_d, plate_t + 2);
            translate([0, 0, plate_t - head_depth / 2 + 0.01]) hole(head_d, head_depth);
        }
        for (p = inserts) translate([p[0], p[1], top]) {
            translate([0, 0, -plate_t / 2]) hole(through_d, plate_t + 2);
            translate([0, 0, -insert[1] / 2 + 0.01]) hole(insert[0], insert[1]);
        }
    }
}
