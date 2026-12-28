// Goniometer bracket
// Carries the two-axis goniometer below the up-down stage.
//
// Print: PETG. Units: mm

use <angle_bracket.scad>

rotate([0, -90, 0]) angle_bracket(
    width      = 76,
    height     = 65,
    reach      = 85,
    screw_rows = [-15, 0, 15],  // three rows of two M5 screws
    head_d     = 11,            // sunk screw heads
    inserts    = [[23.5, -25], [23.5, 25], [73.5, -25], [73.5, 25]],
    insert     = [5.3, 8.5],    // M4 heat-set insert: diameter, depth
    through_d  = 4.5
);
