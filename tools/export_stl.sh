#!/bin/bash
# Makes the STL file of every part again and puts it next to its script. Needs OpenSCAD.
#
#   tools/export_stl.sh                              all parts
#   OPENSCAD=/path/to/openscad tools/export_stl.sh   if OpenSCAD is not found by itself

cd "$(dirname "$0")/../parts" || exit 1
openscad="${OPENSCAD:-$(command -v openscad || echo /Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD)}"
shared="chamber_sizes angle_bracket"   # used by other scripts, not parts themselves
failed=0

for script in */*.scad; do
  part="$(basename "$script" .scad)"
  [[ " $shared " == *" $part "* ]] && continue
  if "$openscad" --export-format binstl -o "${script%.scad}.stl" "$script" > /dev/null 2>&1
  then echo "ok      ${script%.scad}.stl"
  else echo "FAILED  $script"; failed=1
  fi
done
exit $failed
