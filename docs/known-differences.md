# Known differences from the real campus

Found by comparing the map with campus videos and photos on 28 and 29 December 2026, around the School of Management, Cafe 92, LT PCSA and the Main Building. Good first tasks: pick one, look at the source, fix it, and add a before and after picture to your pull request.

Positions are map metres: x east, height above the sea, z south. **Medium** ones are easy to notice, **small** ones are details. Some may already be partly solved by later work, so look first.

## Main Building lobby: Closed ceiling at first floor height right behind the glass front.

- [ ] Medium, near 236.6, 61, 38.3
- Real: Double height behind the front: at first floor a gallery edge with rail and green planter boxes looks down into the lobby.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 321.2 to 323 s; https://www.youtube.com/watch?v=yg37BDfh8cI (autumn 2026) at 14 and 15 s
- Idea: Cut the first floor deck back: void u .1 to about 5, v 27.2 to 38.05, rail and green boxes .4 high along u 5; the panel with the emblem stays at u 5 to 7.2.

## Main Building lobby: Pool only under the stair (u 1.2 to 4.4, v 35.4 to 38); behind the statue stands a panel.

- [ ] Medium, near 239.1, 57.9, 45.1
- Real: A pool with light blue floor and walls runs behind and to the right of the seated statue, rubble walls behind it lit from above, white pillar in it.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 323 to 331.8 s; https://www.youtube.com/watch?v=yg37BDfh8cI (autumn 2026) at 19 to 19.6 s
- Idea: Extend the pool behind the plinth: u 4.4 to 8, v 37.6 to about 40.5, floor and rim light blue #5aaee6, rubble wall behind it up to the ceiling with a light slot at the top.

## Main Building: Wide ground exit is in the wrong bay: open at v 35.4 to 38.1, wall at v 46 to 54.6.

- [ ] Medium, near 249.2, 57.8, 55.4
- Real: The wide exit with the building name above it is at the joint between the louvred part and the block screens, 1.5 bays wide.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 343, 358, 360 s; https://www.youtube.com/watch?v=yg37BDfh8cI (autumn 2026) at 1.0 s
- Idea: Open v 46.4 to 54.6 to the east at y 57.8, letters above it. Keep the smaller exit with the two low walls (north .7 m, south 1 m high) but its bay is not proven.

## Main Building stair: Stair ends at the first floor, wall south of it at v 38.1.

- [ ] Medium, near 235.8, 62.5, 41.5
- Real: The stair goes on to the second floor (stepped white underside above the first flight, a half landing). The first floor is open southward to a hall with the Wall of Achievements, a lit glass cabinet of six doors, and a dashed floor in front.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 337.8, 338.5, 378 to 390 s
- Idea: Add the next flight from y 61.2 (closed with a rope or gate at the first landing is fine) and open the first floor wall v 38.1 for u 5 to 12.

## Main Building roof: Six large shells over v 21.6 to 54.6, one storey higher than the rest, with no straight beam in front.

- [ ] Medium, near 248.3, 74, 43.4
- Real: East roof line is one straight beam over the louvred and the screened part; only low curved shell tops show above it along the whole length.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 358 and 441 s; https://www.youtube.com/watch?v=yg37BDfh8cI (autumn 2026) at 1.0 s
- Idea: Straight beam .6 m high at the present eave along v 3 to 105; shell tops not more than about .8 m above it, over the full length.

## Main Building porch: Name on a blue board that hangs under the canopy.

- [ ] Medium, near 227.1, 58.6, 39.9
- Real: Grey-silver plate with dark letters lying on the front edge of the canopy. Black cylinder lamps, about 8, under the canopy instead of tubes.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 316.5 s; https://www.youtube.com/watch?v=yg37BDfh8cI (autumn 2026) at 10 s
- Idea: Board to #b9bcbd with letters #26282a, moved up onto the front edge; remove the yellow strip; 8 black cylinder lamps .15 by .3 m.

## SOM north-east block: East face south of the yellow stair is only 5.7 m (z 149.4 to 155.1): one window pair and a 2.6 m blank strip with a shut glass door and an unreadable board, marked as unknown.

- [ ] Medium, near 306.9, 57, 153.9
- Real: Blank part about 6.5 m wide at the south end with an OPEN door 1.7 m wide, stair with white solid parapet inside. Blue board above reads INSTITUTE CLASSROOMS, IC-1 to IC-4, SOM AUDITORIUM. North of it at least two window pairs per floor, about 3.5 m apart, dark louvres above, yellow panel in the lower half. Over the door a hooded box window, small blue plate UNDER it.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 503.4 to 506.4 s (board readable at 505.6 and 506.4 s); widths scaled from the storey height of 3.6 m
- Idea: Lengthen the face to z about 161 (12 m south of the stair): window pairs centred at z 151 and 154.5, blank part z 156 to 161.5, door 1.7 m at z 157.7, board 2.2 by .5 m with the text above, box window at y 59.3, plate below it. Name the unit Institute Classrooms and SOM Auditorium.

## SOM front: Name in mixed case on a paler plate with a round emblem to the left of it.

- [ ] Medium, near 266.3, 61, 175
- Real: Single dark capital letters SHAILESH J. MEHTA SCHOOL OF MANAGEMENT with the Hindi line above, straight on the white band; no emblem.
- Source: https://www.youtube.com/watch?v=sugN_8gTDjo at 0.3 and 1.0 s
- Idea: Remove the three discs at z 171.6, plate colour = wall colour, text in capitals, letter height about .35 m.

## SOM forecourt: Four square planters without trees, trees standing beside them in the paving, all red paving to z 189.

- [ ] Medium, near 250.4, 55, 175
- Real: The big rain trees grow IN the square concrete planters among ferns. A long low beige wall bed (about .7 m high) with one row of red cordylines closes the paving to the south, lawn behind it with a brick path; a second long bed stands on the north side with cycles leaning on it, two bins and a rough bank beyond.
- Source: https://www.youtube.com/watch?v=sugN_8gTDjo at 1 to 10.2 s
- Idea: Move the road side trees into the planters (x 250.4, z 171.6 and 180.2). South bed along z 184 from x 252 to 264, .7 high, .9 wide, lawn from there to z 189. North bed along z 163 from x 254 to 265.

## Cafe 92 deck: Deck north of the cafe is open to the sky.

- [ ] Medium, near 304, 62.3, 123.5
- Real: It has its own grey sheet roof with silver edge on white posts, joined to the terrace roof.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 493.2 to 495 s
- Idea: Sheet roof x 299.5 to 309, z 119.8 to 127.8 at y about 62, underside #8b8785, silver edge .15, posts .09 white every 3 m.

## Cafe 92 yard: The very thick tree stands at x 303.5, z 141, 5 m behind the door, as two trunks, one a plain brown drum, the other with a white painted foot.

- [ ] Medium, near 303.5, 56.5, 141
- Real: One trunk about 1.4 m thick with roots, no paint, right beside the cafe door, in a bed with a low concrete kerb .3 m high.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 500.4 to 503.2 s (place measured from the film)
- Idea: Tree at x 308.5, z 139.2 (within 1 m), one trunk; kerb bed x 305 to 309.5, z 138.6 to 140.7, .3 high; notch the roof there instead of at x 302.35 to 304.5.

## Cafe 92 yard: Shed at the far end is 1.9 m wide, a path and grass show beside it.

- [ ] Medium, near 300.1, 56.7, 141
- Real: Grey sheet front closes the whole end of the yard: two wide low dark windows, dark door about .8 m, white wall and light blue pipe railing above.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 501.2 to 503.2 s
- Idea: Widen to z 138.8 to 142, height 2.1; windows 1.1 by .6 m; door .8 m at the south end. The way down beside the cafe has to end north or behind it; its line is only from the map.

## East road: A strip of grass and soil 1 to 2 m wide lies between the concrete road and the cream planter walls.

- [ ] Medium, near 318.3, 57.8, 104
- Real: Brushed concrete runs right up to the walls on both sides; joints about every 3 m; hedge fills the planter behind the dark coping.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 490.6 to 492 s; https://www.youtube.com/watch?v=K_AvdkOmDyI (early 2026) at 0.2 to 10.5 s
- Idea: Widen the concrete to x 317.9 on the west and 325.1 on the east for z 92 to 127.

## SOM Well, new roof: Nine green leaf boxes float in the air round the south edge of the low blue-grey roof; several touch neither roof nor ground.

- [ ] Medium, near 285.2, 58.8, 139.1
- Real: No picture shows them; the 2018 photo has a dark frame with real creepers behind.
- Source: reproducible view: stand at (284, 57.8, 136.5) and look south-east
- Idea: Delete the loop of 9 boxes, or hang thin creepers from the beam at y 60.2 and let them reach 1.2 m down.

## SOM ramp: A guard sits in mid air on the ramp, nothing under him.

- [ ] Medium, near 263.4, 55.4, 181.45
- Real: Nobody can sit there.
- Source: reproducible view: (262, 54.7, 184) looking at (264.5, 55.4, 180.6)
- Idea: Stand him beside the ramp at (264.2, 54.7, 183.4) or give him a chair there.

## Main Building stair: Upper flight has 10 risers.

- [ ] Small, near 237, 60.5, 40.5
- Real: At least 14 risers in view, more below the picture.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 337.8 s
- Idea: 14 to 16 risers in the upper flight, landing lower to match; edges pale brown #b7a283, not yellow.

## Main Building: Red, orange and purple patches show through the gaps of the east block screens.

- [ ] Small, near 248.3, 66, 40
- Real: Gaps are plain dark.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 359, 393 and 442 s
- Idea: Darken or remove what is behind the screens (#2a2826).

## Main Building lobby: White floor stripes only cross the corridor.

- [ ] Small, near 243, 57.8, 38
- Real: Two stripes run the full depth of the lobby, one about .3 m, one about .15 m wide.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 323 s; https://www.youtube.com/watch?v=yg37BDfh8cI (autumn 2026) at 22.2 s
- Idea: Extend the stripes at v 27.25 and 38 to u 1; second one .15 m wide.

## LT PCSA west side: Wall between the last window and the gate is blank.

- [ ] Small, near 280.6, 58.8, 108
- Real: A blue framed door stands there.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 434.2 s
- Idea: Door .95 by 2.1 m, frame #2f88c2, at about z 107 (place from the film order).

## LT PCSA: Names stand on visible plates: foyer (#85765f) and west end of the porch (#c2beb9).

- [ ] Small, near 291, 61, 111
- Real: Letters are straight on the wall.
- Source: https://www.iitb.ac.in/pc-saxena-auditorium-pcsa-booking slider pictures (files dated 2026-04) PCSA1 and pcfoyer2a; https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 451 s
- Idea: Make both sign grounds transparent.

## LT PCSA foyer: Floor is matt dark blue with a clear tile grid.

- [ ] Small, near 290, 59.3, 116
- Real: Even polished grey floor that mirrors light, joints hardly visible.
- Source: https://www.iitb.ac.in/pc-saxena-auditorium-pcsa-booking slider pictures (files dated 2026-04) pcfoyer1, pcfoyer2a
- Idea: Colour #4b4d4f, joints off, more shine.

## LT PCSA hall: Seats bright crimson boxes, front floor white tiles, red lectern with a board LT PCSA.

- [ ] Small, near 295, 58.5, 100
- Real: Seats dusty maroon with black shells and rounded heads, front floor plain polished beige, purple lectern box with the white IITB wheel, desk with black top.
- Source: https://www.iitb.ac.in/pc-saxena-auditorium-pcsa-booking slider pictures (files dated 2026-04) pcsa4, PCSA 2, PCSA7
- Idea: Seat #8b3a55, floor #b9b3a4 without joints, lectern front #5a4fb0 with white wheel, desk top #1c1c1e.

## LT PCSA west steps: Beige box at the head of the steps.

- [ ] Small, near 280.9, 60.2, 113
- Real: Not visible in the film.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 432.4 to 434.3 s
- Idea: Remove, or show a picture.

## LT PCSA foyer: Tree crown grows through the roof edge into the raised platform at the east end.

- [ ] Small, near 309, 61, 115
- Real: Trees stand clear of the roof edge.
- Source: reproducible view: (308.5, 59.7, 121) looking north; https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 490.6 s
- Idea: Move that tree to x 313.5 or lower the crown spread by 2 m.

## LT PCSA and Well walls: Rough stone walls show the pattern of interlocking pavers.

- [ ] Small, near 306, 57.5, 119.4
- Real: Rough broken stone with pale joints.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 434.2 s
- Idea: Use another texture for rock on upright faces.

## Cafe 92 terrace: Ceiling under the terrace roof is cream.

- [ ] Small, near 308, 63.9, 133
- Real: Grey with a metal frame.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 493.4 and 495 s
- Idea: under: #8b8785.

## Cafe 92: Platform along the south side 1.9 m wide; none on the east side.

- [ ] Small, near 308.8, 55.8, 138.3
- Real: About 1.1 m wide with a black strip on the outer third, and it goes on along the east side, about 1.2 m.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 502.6 and 503.2 s
- Idea: z 137.4 to 138.5; add x 312.8 to 314, z 128 to 138.5.

## Cafe 92: Large blue blind in the road window.

- [ ] Small, near 312.8, 57.8, 134.7
- Real: Blinds are beige; posters are yellow.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 496, 502.6 s
- Idea: Blind #c9b48f.

## SOM front: Black steps run 12.1 m, also in front of the glass balustrade.

- [ ] Small, near 265.2, 54.9, 170.5
- Real: Steps only between the yellow column and the ramp; the left bay has a dark plinth with the glass balustrade on it.
- Source: 
- Idea: Steps z 173.2 to 180.4; plinth west of z 172.9.

## SOM atrium: South wall has two dark slabs 1.36 m wide as doors.

- [ ] Small, near 285.6, 56.4, 182
- Real: Two sets of clear glass doors in bronze frames, about 1.6 and 2.4 m wide, 2.6 m high, from the floor.
- Source: https://www.youtube.com/watch?v=WRdKlJc2eMg (official school tour, about 3 years old) at 14.7 s
- Idea: Replace by framed glass, frame #6b5a3c.

## SOM Well hall: Floor is light olive.

- [ ] Small, near 288, 55.15, 161
- Real: Dark grey-green polished stone.
- Source: yp_4853513.jpg
- Idea: #6f7a72, more shine.

## East road: Row of about 15 coloured hire cycles on the lawn behind the hedge.

- [ ] Small, near 314.5, 58.3, 102
- Real: No cycles there.
- Source: https://www.youtube.com/watch?v=kU84BBXbVLA (uploaded 2026-10-29) at 490.6 to 492 s
- Idea: Remove them between z 97 and 107.

## Way down beside the cafe: Between the broad steps and the west wall of the cafe is a slot .65 m wide with grass; you can walk from the yard into it (start (302.6, 55.65, 138.9), walk north 5 s) down to y 55.46 and stand in a dead end at z 129.8.

- [ ] Small, near 302.7, 55.5, 134
- Real: No picture of this side.
- Source: walk test, 3 starts
- Idea: Widen the steps to x 303 (centre 301.5, width 2.95) or close the slot at z 137.5 with a wall 1.2 m high.

## Elsewhere

- [ ] A cook stands inside a wall near the School of Management, at (260.2, 126.2)
- [ ] Two low ledges can be walked through, at (352, 276) and (-275, -343). `js/solid.js` misses solids wider than 16 m: cut them into pieces under 8 m
