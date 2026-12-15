# Double Take — 10 procedural levels, streak scoring, magnifier lens

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/marwankickup/spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/marwankickup/spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game built for the make.fun [best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400). Ten procedurally painted SVG scenes — a sunny park, a coral reef, a lantern festival, deep space — each hide five to nine differences between two near-identical panels: objects removed, recoloured, moved, resized, or added.

Play it offline in a desktop browser from the static files in `game/`: click a difference on either picture, hover for a 2.2x magnifier lens, or hunt by keyboard (arrows + Enter, Tab switches panel, H spends a hint). Wrong clicks cost five seconds; streaks pay bonus points; three hints per level pulse where to look. Stars and unlocks carry across the set.

Run the hand-in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`; serve `game/` with any static server to play.
