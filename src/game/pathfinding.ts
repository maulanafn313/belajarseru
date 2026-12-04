export interface GridPoint {
  x: number;
  y: number;
}

interface Node {
  x: number;
  y: number;
  g: number;
  h: number;
  f: number;
  parent: Node | null;
}

function keyOf(x: number, y: number): string {
  return `${x},${y}`;
}

/**
 * Mencari tile terdekat yang bisa dilalui jika anak mengetuk gedung/pohon/NPC.
 */
export function findNearestWalkable(
  targetX: number,
  targetY: number,
  isWalkable: (x: number, y: number) => boolean,
  cols: number,
  rows: number,
  maxRadius = 4
): GridPoint | null {
  const tx = Math.max(0, Math.min(cols - 1, targetX));
  const ty = Math.max(0, Math.min(rows - 1, targetY));
  if (isWalkable(tx, ty)) return { x: tx, y: ty };

  for (let r = 1; r <= maxRadius; r++) {
    let best: GridPoint | null = null;
    let bestDist = Infinity;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
        const nx = tx + dx;
        const ny = ty + dy;
        if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && isWalkable(nx, ny)) {
          const d = dx * dx + dy * dy;
          if (d < bestDist) {
            bestDist = d;
            best = { x: nx, y: ny };
          }
        }
      }
    }
    if (best) return best;
  }
  return null;
}

/**
 * A* pathfinding ringan untuk grid peta desa (mendukung gerak 4 arah + diagonal aman).
 */
export function findPathAStar(
  start: GridPoint,
  goalRaw: GridPoint,
  isWalkable: (x: number, y: number) => boolean,
  cols: number,
  rows: number
): GridPoint[] {
  const goal = findNearestWalkable(goalRaw.x, goalRaw.y, isWalkable, cols, rows);
  if (!goal) return [];
  if (start.x === goal.x && start.y === goal.y) return [];

  const openMap = new Map<string, Node>();
  const closed = new Set<string>();

  const h = (ax: number, ay: number) => Math.abs(ax - goal.x) + Math.abs(ay - goal.y);

  const startNode: Node = {
    x: start.x,
    y: start.y,
    g: 0,
    h: h(start.x, start.y),
    f: h(start.x, start.y),
    parent: null,
  };
  openMap.set(keyOf(start.x, start.y), startNode);

  const dirs = [
    { dx: 1, dy: 0, cost: 1 },
    { dx: -1, dy: 0, cost: 1 },
    { dx: 0, dy: 1, cost: 1 },
    { dx: 0, dy: -1, cost: 1 },
    { dx: 1, dy: 1, cost: 1.41 },
    { dx: -1, dy: 1, cost: 1.41 },
    { dx: 1, dy: -1, cost: 1.41 },
    { dx: -1, dy: -1, cost: 1.41 },
  ];

  let iterations = 0;
  const maxIterations = 2500;

  while (openMap.size > 0 && iterations < maxIterations) {
    iterations++;
    let current: Node | null = null;
    for (const node of openMap.values()) {
      if (!current || node.f < current.f) {
        current = node;
      }
    }
    if (!current) break;

    if (current.x === goal.x && current.y === goal.y) {
      const path: GridPoint[] = [];
      let curr: Node | null = current;
      while (curr && !(curr.x === start.x && curr.y === start.y)) {
        path.push({ x: curr.x, y: curr.y });
        curr = curr.parent;
      }
      return path.reverse();
    }

    const cKey = keyOf(current.x, current.y);
    openMap.delete(cKey);
    closed.add(cKey);

    for (const dir of dirs) {
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const nKey = keyOf(nx, ny);
      if (closed.has(nKey)) continue;
      if (!isWalkable(nx, ny)) continue;

      // Jangan memotong sudut dinding saat bergerak diagonal
      if (dir.dx !== 0 && dir.dy !== 0) {
        if (!isWalkable(current.x + dir.dx, current.y) || !isWalkable(current.x, current.y + dir.dy)) {
          continue;
        }
      }

      const tentativeG = current.g + dir.cost;
      const existing = openMap.get(nKey);
      if (!existing || tentativeG < existing.g) {
        const hv = h(nx, ny);
        openMap.set(nKey, {
          x: nx,
          y: ny,
          g: tentativeG,
          h: hv,
          f: tentativeG + hv,
          parent: current,
        });
      }
    }
  }

  return [];
}
