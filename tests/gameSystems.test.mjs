import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { WELCOME_GARDEN_MAP } = require('../dist-test/game/maps/welcomeGardenMap.js');
const { AStarPathfinder } = require('../dist-test/game/systems/AStarPathfinder.js');
const { CollisionGrid } = require('../dist-test/game/systems/CollisionGrid.js');
const { computeDepth, gridToWorld, worldToGrid } = require('../dist-test/game/utils/isoMath.js');
const { progressManager } = require('../dist-test/systems/ProgressManager.js');

test('isoMath gridToWorld and worldToGrid round-trip accurately', () => {
  const originX = 950;
  const originY = 230;

  for (const [col, row] of [
    [0, 0],
    [9, 16],
    [12, 9],
    [21, 21],
  ]) {
    const world = gridToWorld(col, row, originX, originY);
    const back = worldToGrid(world.x, world.y, originX, originY);
    assert.ok(Math.abs(back.col - col) < 1e-9);
    assert.ok(Math.abs(back.row - row) < 1e-9);
  }

  assert.ok(computeDepth(200) > computeDepth(100));
});

test('CollisionGrid blocks pond water & buildings while keeping bridge and paths walkable', () => {
  const grid = new CollisionGrid(WELCOME_GARDEN_MAP);

  assert.equal(grid.isTileWalkable(9, 16), true);
  assert.equal(grid.isTileWalkable(11, 9), true);
  assert.equal(grid.isTileWalkable(12, 10), true);

  assert.equal(grid.isTileWalkable(12, 7), false);
  assert.equal(grid.isTileWalkable(12, 11), false);

  assert.equal(grid.isTileWalkable(5, 4), false);
  assert.equal(grid.isTileWalkable(9, 2), false);
  assert.equal(grid.isTileWalkable(2, 10), false);

  assert.equal(grid.isTileWalkable(-1, 5), false);
  assert.equal(grid.isTileWalkable(22, 5), false);
});

test('AStarPathfinder routes across wooden bridge to Memory Trail without crossing water', () => {
  const grid = new CollisionGrid(WELCOME_GARDEN_MAP);
  const pathfinder = new AStarPathfinder(grid);

  const path = pathfinder.findPath({ col: 9, row: 15 }, { col: 17, row: 9 });
  assert.ok(path.length > 0, 'Expected a valid path to Memory Trail entrance');

  for (const step of path) {
    assert.equal(
      grid.isTileWalkable(step.col, step.row),
      true,
      `Path stepped onto non-walkable tile (${step.col}, ${step.row})`,
    );
  }

  const last = path[path.length - 1];
  assert.deepEqual(last, { col: 17, row: 9 });

  const blocked = pathfinder.findPath({ col: 9, row: 15 }, { col: 12, row: 7 });
  assert.deepEqual(blocked, []);
});

test('ProgressManager enforces sequential unlock, Free Exploration, and reset', () => {
  progressManager.resetProgress();
  let state = progressManager.getState();

  assert.equal(state.locations.welcome_garden, 'unlocked');
  assert.equal(state.locations.memory_gallery, 'locked');
  assert.equal(progressManager.isLocationAccessible('memory_gallery'), false);
  assert.equal(state.freeExplorationUnlocked, false);

  const res1 = progressManager.completeLocation('welcome_garden');
  assert.equal(res1.newlyCompleted, true);
  assert.equal(res1.unlockedNext, 'memory_gallery');
  assert.equal(progressManager.isLocationAccessible('memory_gallery'), true);
  assert.equal(progressManager.isLocationAccessible('little_things_house'), false);

  progressManager.completeLocation('memory_gallery');
  progressManager.completeLocation('little_things_house');
  progressManager.completeLocation('memory_trail');
  progressManager.completeLocation('birthday_castle');

  state = progressManager.getState();
  assert.equal(state.freeExplorationUnlocked, true);
  assert.equal(progressManager.isLocationAccessible('birthday_castle'), true);

  progressManager.resetProgress();
  state = progressManager.getState();
  assert.equal(state.freeExplorationUnlocked, false);
  assert.equal(state.locations.welcome_garden, 'unlocked');
  assert.equal(state.locations.memory_gallery, 'locked');
  assert.equal(progressManager.hasMetFarell(), false);

  progressManager.markFarellMet();
  assert.equal(progressManager.hasMetFarell(), true);
  progressManager.resetProgress();
  assert.equal(progressManager.hasMetFarell(), false);
});

test('All interactive seat exit anchors stand cleanly on walkable tiles', () => {
  const grid = new CollisionGrid(WELCOME_GARDEN_MAP);
  for (const obj of WELCOME_GARDEN_MAP.interactiveObjects) {
    if (obj.exitCol !== undefined && obj.exitRow !== undefined) {
      const world = gridToWorld(obj.exitCol, obj.exitRow, 950, 230);
      assert.equal(
        grid.canStandAtWorld(world.x, world.y, 950, 230),
        true,
        `Exit anchor for ${obj.id} (${obj.exitCol}, ${obj.exitRow}) must be walkable`,
      );
    }
  }
});

test('Bridge corridor, pond water boundary, solid building walls, and paired seats are geometrically consistent', () => {
  const grid = new CollisionGrid(WELCOME_GARDEN_MAP);
  const pathfinder = new AStarPathfinder(grid);

  // Continuous bridge crossing check: every step from west path (col 9.5) across bridge (cols 10..14) to east path (col 14.5) must be standable!
  for (let c = 9.5; c <= 14.5; c += 0.25) {
    const bp = gridToWorld(c, 9.5, 950, 230);
    assert.equal(
      grid.canStandAtWorld(bp.x, bp.y, 950, 230),
      true,
      `Bridge crossing step at (${c}, 9.5) must be continuously standable`,
    );
  }

  // Pond water north/south of bridge and curved pond body are non-walkable
  for (const [wc, wr] of [
    [12, 7.5],
    [12, 8.1],
    [12, 11.2],
    [11, 10.7],
    [13, 8.1],
  ]) {
    const wp = gridToWorld(wc, wr, 950, 230);
    assert.equal(
      grid.canStandAtWorld(wp.x, wp.y, 950, 230),
      false,
      `Pond water at (${wc}, ${wr}) must block character standing`,
    );
  }

  // Building walls block movement, while entrance door pads stay standable
  for (const [bc, br] of [
    [5, 4],
    [9.5, 2],
    [2, 10],
    [15, 4],
  ]) {
    const bp = gridToWorld(bc, br, 950, 230);
    assert.equal(
      grid.canStandAtWorld(bp.x, bp.y, 950, 230),
      false,
      `Building solid interior (${bc}, ${br}) must block walking`,
    );
  }
  for (const door of WELCOME_GARDEN_MAP.doors) {
    const dp = gridToWorld(door.doorCol, door.doorRow, 950, 230);
    assert.equal(
      grid.canStandAtWorld(dp.x, dp.y, 950, 230),
      true,
      `Door pad ${door.id} must remain standable`,
    );
  }

  // All valid WORLD_SEATS must have separate anchors for Dirra & Farell and walkable approach & exit
  for (const seat of WELCOME_GARDEN_MAP.seats) {
    const distBetweenSeats = Math.hypot(
      seat.dirraSeat.col - seat.farellSeat.col,
      seat.dirraSeat.row - seat.farellSeat.row,
    );
    assert.ok(distBetweenSeats >= 0.4, `Seat ${seat.id} must separate Dirra and Farell anchors`);

    const appW = gridToWorld(seat.approachCol, seat.approachRow, 950, 230);
    assert.equal(
      grid.canStandAtWorld(appW.x, appW.y, 950, 230),
      true,
      `Approach for ${seat.id} must be walkable`,
    );

    const exitD = gridToWorld(seat.dirraExit.col, seat.dirraExit.row, 950, 230);
    const exitF = gridToWorld(seat.farellExit.col, seat.farellExit.row, 950, 230);
    assert.equal(grid.canStandAtWorld(exitD.x, exitD.y, 950, 230), true);
    assert.equal(grid.canStandAtWorld(exitF.x, exitF.y, 950, 230), true);
  }

  // Recovery helpers find nearby clear space
  const blockedCenter = gridToWorld(12, 8, 950, 230);
  const nearestTile = pathfinder.findNearestWalkableTile({ col: 12, row: 8 }, 3);
  assert.ok(nearestTile && grid.isTileWalkable(nearestTile.col, nearestTile.row));
  const nearestWorld = grid.findNearestWalkableWorld(blockedCenter.x, blockedCenter.y, 950, 230, 120);
  assert.ok(nearestWorld && grid.canStandAtWorld(nearestWorld.x, nearestWorld.y, 950, 230));

  // Flower gift tracking persists and resets cleanly
  progressManager.resetProgress();
  assert.equal(progressManager.getState().receivedFlowerCount, 0);
  assert.equal(progressManager.recordFlowerFromFarell(), 1);
  assert.equal(progressManager.recordFlowerFromFarell(), 2);
  progressManager.resetProgress();
  assert.equal(progressManager.getState().receivedFlowerCount, 0);
});
