// Hinged tracker mount
// Three round pads stick to the head and carry the head tracker. The hinges follow the
// curve of the head. The mount is printed in one piece, with the hinges already joined.
//
// Print: flat on the bed, without supports. Units: mm

/* [Pads and arms] */
pad_d      = 27;
pad_t      = 2.5;
arm_l      = 44;          // middle pad to outer pad, centre to centre
arm_w      = 8.4;
arm_angles = [30, 150];

/* [Hinges] */
clearance = 0.4;          // gap that keeps the hinge free after printing
pin_d     = 2.4;
knuckle_d = 5;
knuckle_w = 4;
pad_gap   = 1.0;          // gap between pad and hinge

/* [Boss for the tracker] */
boss_d      = 10;
boss_h      = 6;
set_screw_d = 3.2;        // from above
rod_d       = 2.7;        // from the side
rod_z       = 3;          // height above the pad

$fn = 100;

hinge_z = max(pad_t, knuckle_d / 2);                  // keeps the underside flat
x_in    = pad_d / 2 + knuckle_d / 2 + pad_gap;        // inner hinge
x_out   = arm_l - pad_d / 2 - knuckle_d / 2 - pad_gap; // outer hinge

hinged_tracker_mount();

module hinged_tracker_mount() {
    centre_pad();
    for (a = arm_angles) rotate([0, 0, a]) {
        knuckle(x_in, pad_d / 2 - 2);
        link();
        knuckle(x_out, arm_l - pad_d / 2);
        translate([arm_l, 0, 0]) cylinder(h = pad_t, d = pad_d);
    }
}

module centre_pad() {
    difference() {
        union() {
            cylinder(h = pad_t, d = pad_d);
            translate([0, 0, pad_t]) cylinder(h = boss_h, d = boss_d);
        }
        translate([0, 0, pad_t + rod_z]) rotate([0, 90, 0]) cylinder(h = boss_d + 2, d = rod_d, center = true);
        translate([0, 0, pad_t + boss_h / 2]) cylinder(h = boss_h / 2 + 1, d = set_screw_d);
    }
}

module bar(x, d, w) translate([x, 0, hinge_z]) rotate([90, 0, 0]) cylinder(h = w, d = d, center = true);

// Half of a hinge that belongs to a pad. x: hinge axis, x_pad: where it grows out of the pad.
module knuckle(x, x_pad) {
    difference() {
        hull() {
            translate([x_pad, -knuckle_w / 2, 0]) cube([2, knuckle_w, pad_t]);
            bar(x, knuckle_d, knuckle_w);
        }
        translate([x, 0, hinge_z]) teardrop(pin_d + 2 * clearance, knuckle_w + 2);
    }
}

// Middle piece with a pin at both ends.
module link() {
    difference() {
        hull() { bar(x_in, knuckle_d, arm_w); bar(x_out, knuckle_d, arm_w); }
        for (x = [x_in, x_out]) translate([x, 0, hinge_z])
            cube([knuckle_d + 5, knuckle_w + 2 * clearance, knuckle_d + 5], center = true);
    }
    for (x = [x_in, x_out]) bar(x, pin_d, arm_w);
}

// Hole with a 45 degree roof, so that it prints without supports.
module teardrop(d, h) {
    rotate([90, 0, 0]) linear_extrude(height = h, center = true) hull() {
        circle(d = d);
        polygon([[-d / 2, 0], [d / 2, 0], [0, d / 2]]);
    }
}
