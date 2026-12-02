# Ancient Astronomer — implementation tasks

Source of truth for design: `Ancient_Astronomer.txt`.

Use this file to track what is done and what is left. Check a box when that item works in the game. Add finer subtasks as nested bullets under the parent. A parent is done only when its subtasks are done.

The simulation may know true astronomical values. The player UI must not reveal them unless a tool the player built can produce that reading.

## Already built

These exist in the current scene (`index.html`, `script.js`, `scene3d.js`). Later tasks should extend them rather than replace them blindly.

- [x] Three.js scene with ground, trees, a picnic table, compass, and grid
- [x] Date, time, timezone, latitude, and longitude controls
- [x] Sun altitude and azimuth via SunCalc, drawn in the sky
- [x] Directional sunlight and a stick with a computed shadow
- [x] Sundial mesh with gnomon angle, rotation, and “align to latitude”
- [x] Moon position and phase texture
- [x] Star catalog (~1000) placed from right ascension and declination
- [x] Planets in the sky with simplified orbital motion
- [x] ID mode, meridian arc, and visual-perception size toggle
- [x] Orbit camera plus keyboard movement

## World approach

Decided before building the walkable world. The place is Copernicus’s canonry at Frombork: brick Gothic cathedral hill, a small house, a walled yard, and the Vistula lagoon. Quiet and scholarly. A fantasy castle town fights the game.

The playable ground stays real-time meshes in meters. Posts, strings, buildings, and terrain have to cast and receive a moving sun shadow, and the player has to edit them. A Gaussian-splat world (World Labs Marble, rendered in Three.js with Spark) is a backdrop only: the cathedral and the far shore, outside the measuring yard. Marble also exports a collider mesh, and its API is set to be discontinued on 8 January 2027, so the game does not depend on it.

Props (house, desk, tools, trees, walls) are game-ready glTF meshes, generated or modeled, then scaled to real meters. Meshy, Tripo, and Hunyuan 3D are the generators to try. Target roughly 10k–50k triangles for a browser, with tileable materials so sunlight stays live. Generated textures often have shadows baked in; those get replaced before a prop is used for measuring.

The floating compass labels, latitude and longitude grid, and modern control panel stay debug-only.

- [ ] Upgrade Three.js past r128 so glTF, shadows, and Spark can share one renderer
- [ ] Metric courtyard the player can walk: packed earth, a wall, a door, a clear area for posts
- [ ] One canon’s house at real scale, with a desk inside
- [ ] Sun-linked sky and fog toward the lagoon; the sun remains the only shadow caster
- [ ] Distant cathedral and shore as a backdrop that is not measured and does not receive gameplay shadows
- [ ] A few dressed props (trees, bench, chest) in meters, after a side-by-side test of Meshy, Tripo, and Hunyuan
- [ ] Debug overlays hidden during play

## 1. Player in the world

The current camera orbits the scene. Play happens from the ground.

- [ ] Character controller: walk, look, and collide with the ground
- [ ] Interact ray from the view for tools, posts, the desk, and the math table
- [ ] Keep a free-look debug camera separate from play
- [ ] Body and held items block or occupy space so a ruler can be raised to the sky

## 2. One simulation clock

Date and time already drive the sun from the control panel. Everything else should follow the same clock.

- [ ] Single state object: date, time, timezone, latitude, longitude
- [ ] Sun, Moon, stars, planets, shadows, and measurement displays all read that state
- [ ] Advance and rewind time continuously, not only by the current day and hour buttons
- [ ] Jump to an arbitrary date and time, including dates in the early 1500s
- [ ] Catalog of notable eclipses the player can jump to
- [ ] Pause, play, and a chosen time scale (minutes, hours, days)

## 3. Era and what the player is allowed to see

The look is specified under World approach. These items are the player-facing rules.

- [ ] Ground, buildings, and tools read as Frombork around 1510: brick, limewash, oak, tile, packed earth
- [ ] Remove altitude, azimuth, and other computed answers from the player panel
- [ ] Leave those values available to code, the debug camera, and tests
- [ ] Player learns time and date from a sundial or equivalent, not from a digital clock

## 4. Building and terrain

- [ ] Place the canon’s house from parts (floor, walls, roof, door) on the metric courtyard
- [ ] Place additional building types with the same system
- [ ] Snap structures to the ground and to each other
- [ ] Raise, lower, and flatten terrain inside the yard
- [ ] Clear trees and obstacles along a sightline or baseline
- [ ] Save and load buildings, terrain edits, placed tools, and drawings

## 5. Sky accurate enough to measure

Sun and Moon positions are already usable. Planets are approximate. Eclipses are not modeled.

- [ ] Real orbital positions for Mercury, Venus, Mars, Jupiter, and Saturn at the simulation date
- [ ] Planets rise and set at the observer’s latitude and longitude
- [ ] Solar eclipses: partial and total darkening, and a coverage fraction
- [ ] Lunar eclipses: timing and how much of the disk is in shadow
- [ ] Sun and Moon angular sizes at the observer match reality closely enough for a ruler reading
- [ ] Sunlight casts shadows from posts, buildings, and the gnomon
- [ ] Retire the stick’s separate shadow graphic once real shadows are measurable

## 6. Crafting and placing tools

Tools are built and placed by the player. The sundial today is spawned by the scene.

- [ ] Crafting list: sundial, plumb line, ruler, metered string, post, protractor
- [ ] Inventory and a way to place or equip each tool
- [ ] Each placed tool has a stable name (“Post 1”) and a position in the world
- [ ] Picking up, moving, and removing a placed tool

### 6.1 Sundial

- [ ] Player builds it and chooses gnomon angle and base rotation
- [ ] Shadow on the dial can be read as local time
- [ ] Seasonal change of the shadow can be read as a date clue
- [ ] No numeric altitude or azimuth on the dial itself

### 6.2 Plumb line

- [ ] Hang a line that defines local vertical
- [ ] Use it to set a post along the direction toward the Earth’s center
- [ ] Reading stays vertical when the ground under it is uneven

### 6.3 Ruler

- [ ] Measure a short distance between two points in the world
- [ ] Hold it at arm’s length against the sky
- [ ] Report angular separation between two targets (Sun, Moon, star, planet, horizon)
- [ ] Store the reading on the named ruler or the last measurement

### 6.4 Metered string

- [ ] Stretch between two points for a longer baseline
- [ ] Show length in the same units as the ruler
- [ ] Keep the length when the endpoints move

### 6.5 Posts

- [ ] Place a post of a chosen height
- [ ] Name it and remember that height
- [ ] Shadow length and azimuth update as the sun moves
- [ ] Several posts can exist at once and be told apart

### 6.6 Protractor

- [ ] Measure an angle in the world between three points or two edges
- [ ] Measure an altitude above the horizon
- [ ] Measure an angle on a drawing at the desk
- [ ] Store the reading with the objects it referred to

## 7. Desk

- [ ] Place a desk in the world
- [ ] Sight an object and mark it on a sheet
- [ ] A sheet remembers which objects its marks refer to
- [ ] Marks move on the sheet when simulation time changes
- [ ] Measure distances and angles on the sheet with the ruler and protractor
- [ ] Multiple sheets, each with a date of creation

## 8. Math table

- [ ] Place the table and open it as a writing surface
- [ ] Write equations by hand or as text
- [ ] Draw geometric shapes and constructions
- [ ] Show the current date and time once the player has a way to know them
- [ ] Bind a live measurement by name, for example `Post 1` height and `Post 1` shadow length
- [ ] Bound values change when time, date, or the sun changes
- [ ] Sheets can be saved with the world

## 9. Measurement record

Shared data underneath the desk, the math table, and the discovery log.

- [ ] A reading stores tool, targets, value, unit, and the simulation time it was taken
- [ ] Desk and math table subscribe to readings by name
- [ ] Readings update when their source is live (shadow length) and stay fixed when the player chose to record a snapshot
- [ ] List of readings the player can review in the world

## 10. Discoveries

Each goal needs an in-world method, a place to enter the player’s estimate, and a way to replace that estimate with a better one. Do not show the accepted modern value.

### 10.1 Shape of the Earth

- [ ] Observe from more than one latitude, or travel between sites
- [ ] Compare star altitudes and plumb lines between sites
- [ ] Record an estimate: flat or curved, with the notes that support it

### 10.2 Diameter of the Earth

- [ ] Two sites on the same date with measured shadow angles
- [ ] A baseline between the sites, measured or given as a journey distance
- [ ] Enter and revise a diameter estimate from those inputs

### 10.3 Diameter of the Moon

- [ ] Angular diameter from the ruler or a desk drawing
- [ ] Combine with a distance estimate when one exists
- [ ] Enter and revise a diameter estimate

### 10.4 Distance from the Earth to the Moon

- [ ] Method from eclipse timing, or parallax between two sites
- [ ] Enter and revise a distance estimate

### 10.5 Diameter of the Sun

- [ ] Angular diameter from the ruler or a desk drawing
- [ ] Scale by an Earth–Sun distance estimate when one exists
- [ ] Enter and revise a diameter estimate

### 10.6 Distance from the Earth to the Sun

- [ ] Geometry from the Moon’s quarter phase, or a later method the player constructs
- [ ] Enter and revise a distance estimate

### 10.7 Shape of planetary orbits

- [ ] Log a planet’s position over many nights on the desk
- [ ] Fit those marks on the math table
- [ ] Enter and revise an orbit description (shape and center)

### 10.8 Distance to the planets

- [ ] Turn orbital drawings into a distance from the Earth and from the Sun
- [ ] One estimate per planet, each revisable
- [ ] Mercury, Venus, Mars, Jupiter, and Saturn at minimum

## 11. Discovery log

- [ ] The eight goals above, in that order, with the player’s current estimate
- [ ] History of earlier estimates so a refinement is visible
- [ ] A goal can be attempted before the previous one is finished
- [ ] The log lives in the world (desk or math table), not in a modern menu of answers
