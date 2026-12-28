// Sizes shared by the water chamber, the collar and the gasket. Units: mm

opening_d = 150;    // inner diameter of the chamber
wall      = 6;      // wall thickness
seal_h    = 16;     // lower part that carries the two O-rings
step_h    = 10;     // wider ring that the collar screws press on
v_offset  = 1.0;    // screw groove: height above the middle of that ring

gasket_t = 1.6;
film_t   = 0.2;     // allowance for the film

body_d  = opening_d + 2 * wall;
ring_d  = body_d + 10;
stack_t = gasket_t + film_t;

$fn = 150;
