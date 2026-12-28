// Hanging bracket
// Hangs the up-down stage below the two horizontal stages.
//
// Units: mm

use <angle_bracket.scad>

rotate([0, -90, 0]) angle_bracket(
    width      = 70,
    height     = 40,
    reach      = 109,
    screw_rows = [0],           // one row of two M5 screws
    head_d     = 10,            // sunk screw heads
    inserts    = [[65, -15], [65, 15], [89, -15], [89, 15]],
    insert     = [7.1, 6.5],    // M5 heat-set insert: diameter, depth
    through_d  = 5.5
);
