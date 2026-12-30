
import Vector2 from "./Vector2.js";
import CollisionSystem from "./CollisionSystem.js";
import SpatialGrid from "./SpatialGrid.js";
import MovementSystem from "./MovementSystem.js";

export class PhysicsWorld {
  constructor(options = {}) {
    this.bounds = {
      left: options.left ?? 0,
      top: options.top ?? 0,
      right: options.right ?? 1200,
      bottom: options.bottom ?? 800
    };

    this.collisionSystem = new CollisionSystem(
      options.collision
    );

    this.spatialGrid = new SpatialGrid(
      options.cellSize ?? 128
    );

    this.movementSystem = new MovementSystem(
      options.movement
    );

    this.entities = new Set();

    this.iterations = Math.max(
      1,
      options.iterations ?? 1
    );

    this.resolveCollisions =
      options.resolveCollisions ?? true;

    this.stats = {
      updates: 0,
      entityCount: 0,
      collisionCount: 0
    };
  }

  addEntity(entity) {
    if (!entity || !entity.position) {
      throw new Error(
        "PhysicsWorld.addEntity requires an entity with a position."
      );
    }

    if (!(entity.position instanceof Vector2)) {
      entity.position = Vector2.from(entity.position);
    }

    if (!(entity.velocity instanceof Vector2)) {
      entity.velocity = Vector2.from(entity.velocity);
    }

    if (!(entity.acceleration instanceof Vector2)) {
      entity.acceleration = Vector2.from(entity.acceleration);
    }

    this.entities.add(entity);

    return entity;
  }

  removeEntity(entity) {
    this.spatialGrid.remove(entity);
    return this.entities.delete(entity);
  }

  clear() {
    this.entities.clear();
    this.spatialGrid.clear();

    this.stats.entityCount = 0;
    this.stats.collisionCount = 0;
  }

  setBounds(left, top, right, bottom) {
    if (right <= left || bottom <= top) {
      throw new Error("PhysicsWorld bounds are invalid.");
    }

    this.bounds = {
      left,
      top,
      right,
      bottom
    };
  }

  getActiveEntities() {
    return [...this.entities].filter(
      entity => entity.active !== false
    );
  }

  updateMovement(delta) {
    const entities = this.getActiveEntities();

    for (const entity of entities) {
      this.movementSystem.updateEntity(
        entity,
        delta,
        {
          bounds: entity.keepInsideArena
            ? this.bounds
            : undefined
        }
      );
    }
  }

  buildCollisionPairs() {
    const activeEntities = this.getActiveEntities();

    this.spatialGrid.rebuild(activeEntities);

    return this.spatialGrid.getPotentialPairs();
  }

  canCollide(a, b) {
    if (a === b) return false;
    if (a.active === false || b.active === false) return false;

    if (a.collisionEnabled === false) return false;
    if (b.collisionEnabled === false) return false;

    if (
      a.collisionGroup !== undefined &&
      b.collisionMask !== undefined &&
      (a.collisionGroup & b.collisionMask) === 0
    ) {
      return false;
    }

    if (
      b.collisionGroup !== undefined &&
      a.collisionMask !== undefined &&
      (b.collisionGroup & a.collisionMask) === 0
    ) {
      return false;
    }

    return true;
  }

  handleCollision(collision) {
    if (!collision) return;

    const a = collision.a;
    const b = collision.b;

    if (typeof a.onCollision === "function") {
      a.onCollision(collision, b);
    }

    if (typeof b.onCollision === "function") {
      b.onCollision(
        {
          ...collision,
          a: b,
          b: a,
          normal: collision.normal.clone().negate()
        },
        a
      );
    }

    if (!this.resolveCollisions) return;

    const inverseMassA = a.static
      ? 0
      : 1 / Math.max(0.0001, a.mass ?? 1);

    const inverseMassB = b.static
      ? 0
      : 1 / Math.max(0.0001, b.mass ?? 1);

    this.collisionSystem.resolvePair(
      collision,
      inverseMassA,
      inverseMassB
    );
  }

  update(delta) {
    if (!Number.isFinite(delta) || delta <= 0) {
      return;
    }

    this.collisionSystem.resetStats();

    this.updateMovement(delta);

    for (let iteration = 0; iteration < this.iterations; iteration++) {
      const pairs = this.buildCollisionPairs();

      for (const [a, b] of pairs) {
        if (!this.canCollide(a, b)) continue;

        const collision = this.collisionSystem.test(a, b);

        if (collision) {
          this.handleCollision(collision);
        }
      }
    }

    this.stats.updates++;
    this.stats.entityCount = this.entities.size;
    this.stats.collisionCount =
      this.collisionSystem.stats.hits;
  }

  getStats() {
    return {
      ...this.stats,
      collision: this.collisionSystem.getStats(),
      spatialGrid: this.spatialGrid.getStats()
    };
  }
}

export default PhysicsWorld;
