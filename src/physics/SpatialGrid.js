
export class SpatialGrid {
  constructor(cellSize = 128) {
    this.cellSize = Math.max(16, cellSize);
    this.cells = new Map();
    this.entityCells = new Map();
  }

  getKey(x, y) {
    return `${x},${y}`;
  }

  getCellRange(bounds) {
    return {
      minX: Math.floor(bounds.left / this.cellSize),
      maxX: Math.floor(bounds.right / this.cellSize),
      minY: Math.floor(bounds.top / this.cellSize),
      maxY: Math.floor(bounds.bottom / this.cellSize)
    };
  }

  getBounds(entity) {
    const x = entity.position.x;
    const y = entity.position.y;

    if (entity.shape === "rectangle") {
      const halfWidth = entity.width / 2;
      const halfHeight = entity.height / 2;

      return {
        left: x - halfWidth,
        right: x + halfWidth,
        top: y - halfHeight,
        bottom: y + halfHeight
      };
    }

    const radius = entity.radius ?? entity.size ?? 0;

    return {
      left: x - radius,
      right: x + radius,
      top: y - radius,
      bottom: y + radius
    };
  }

  insert(entity) {
    if (!entity || !entity.position) return;

    this.remove(entity);

    const bounds = this.getBounds(entity);
    const range = this.getCellRange(bounds);
    const keys = [];

    for (let y = range.minY; y <= range.maxY; y++) {
      for (let x = range.minX; x <= range.maxX; x++) {
        const key = this.getKey(x, y);

        let cell = this.cells.get(key);

        if (!cell) {
          cell = new Set();
          this.cells.set(key, cell);
        }

        cell.add(entity);
        keys.push(key);
      }
    }

    this.entityCells.set(entity, keys);
  }

  remove(entity) {
    const keys = this.entityCells.get(entity);

    if (!keys) return;

    for (const key of keys) {
      const cell = this.cells.get(key);

      if (!cell) continue;

      cell.delete(entity);

      if (cell.size === 0) {
        this.cells.delete(key);
      }
    }

    this.entityCells.delete(entity);
  }

  clear() {
    this.cells.clear();
    this.entityCells.clear();
  }

  rebuild(entities) {
    this.clear();

    for (const entity of entities) {
      if (entity.active === false) continue;
      this.insert(entity);
    }
  }

  query(bounds) {
    const range = this.getCellRange(bounds);
    const results = new Set();

    for (let y = range.minY; y <= range.maxY; y++) {
      for (let x = range.minX; x <= range.maxX; x++) {
        const cell = this.cells.get(this.getKey(x, y));

        if (!cell) continue;

        for (const entity of cell) {
          results.add(entity);
        }
      }
    }

    return [...results];
  }

  queryEntity(entity) {
    return this.query(this.getBounds(entity)).filter(
      candidate => candidate !== entity
    );
  }

  getPotentialPairs() {
    const pairs = [];
    const seen = new Set();

    for (const cell of this.cells.values()) {
      const entities = [...cell];

      for (let i = 0; i < entities.length; i++) {
        for (let j = i + 1; j < entities.length; j++) {
          const a = entities[i];
          const b = entities[j];

          const idA = a.id ?? String(entities.indexOf(a));
          const idB = b.id ?? String(entities.indexOf(b));

          const key = idA < idB
            ? `${idA}|${idB}`
            : `${idB}|${idA}`;

          if (seen.has(key)) continue;

          seen.add(key);
          pairs.push([a, b]);
        }
      }
    }

    return pairs;
  }

  getStats() {
    let occupiedCells = 0;
    let totalEntries = 0;

    for (const cell of this.cells.values()) {
      occupiedCells++;
      totalEntries += cell.size;
    }

    return {
      occupiedCells,
      totalEntries,
      trackedEntities: this.entityCells.size,
      cellSize: this.cellSize
    };
  }
}

export default SpatialGrid;
