
import Vector2 from "./Vector2.js";

export class MovementSystem {
  constructor(options = {}) {
    this.options = {
      defaultFriction: 0.88,
      defaultMaxSpeed: 420,
      boundaryPadding: 0,
      ...options
    };
  }

  ensureVectors(entity) {
    if (!(entity.position instanceof Vector2)) {
      entity.position = Vector2.from(entity.position);
    }

    if (!(entity.velocity instanceof Vector2)) {
      entity.velocity = Vector2.from(entity.velocity);
    }

    if (!(entity.acceleration instanceof Vector2)) {
      entity.acceleration = Vector2.from(entity.acceleration);
    }
  }

  applyInput(entity, input, acceleration, delta) {
    this.ensureVectors(entity);

    const direction = Vector2.from(input);

    if (!direction.isZero()) {
      direction.normalize();

      entity.acceleration.add(
        direction.multiply(acceleration)
      );
    }

    entity.velocity.add(
      entity.acceleration.clone().multiply(delta)
    );

    entity.acceleration.set(0, 0);
  }

  applyFriction(entity, friction, delta) {
    this.ensureVectors(entity);

    const safeFriction = Math.max(0, Math.min(1, friction));
    const factor = Math.pow(safeFriction, delta * 60);

    entity.velocity.multiply(factor);
  }

  clampSpeed(entity, maxSpeed = this.options.defaultMaxSpeed) {
    this.ensureVectors(entity);

    entity.velocity.limit(Math.max(0, maxSpeed));
  }

  integrate(entity, delta) {
    this.ensureVectors(entity);

    if (entity.active === false || entity.static === true) {
      return;
    }

    entity.position.add(
      entity.velocity.clone().multiply(delta)
    );
  }

  keepInsideBounds(entity, bounds, padding = this.options.boundaryPadding) {
    this.ensureVectors(entity);

    const radius = entity.radius ?? entity.size ?? 0;

    const minX = bounds.left + radius + padding;
    const maxX = bounds.right - radius - padding;
    const minY = bounds.top + radius + padding;
    const maxY = bounds.bottom - radius - padding;

    let collided = false;

    if (entity.position.x < minX) {
      entity.position.x = minX;
      entity.velocity.x = Math.max(0, entity.velocity.x);
      collided = true;
    } else if (entity.position.x > maxX) {
      entity.position.x = maxX;
      entity.velocity.x = Math.min(0, entity.velocity.x);
      collided = true;
    }

    if (entity.position.y < minY) {
      entity.position.y = minY;
      entity.velocity.y = Math.max(0, entity.velocity.y);
      collided = true;
    } else if (entity.position.y > maxY) {
      entity.position.y = maxY;
      entity.velocity.y = Math.min(0, entity.velocity.y);
      collided = true;
    }

    return collided;
  }

  updateEntity(entity, delta, settings = {}) {
    if (!Number.isFinite(delta) || delta <= 0) return;

    this.ensureVectors(entity);

    const friction = settings.friction ??
      entity.friction ??
      this.options.defaultFriction;

    const maxSpeed = settings.maxSpeed ??
      entity.maxSpeed ??
      this.options.defaultMaxSpeed;

    this.applyFriction(entity, friction, delta);
    this.clampSpeed(entity, maxSpeed);
    this.integrate(entity, delta);

    if (settings.bounds) {
      this.keepInsideBounds(
        entity,
        settings.bounds,
        settings.padding
      );
    }
  }

  update(entities, delta, settings = {}) {
    if (!Array.isArray(entities)) return;

    for (const entity of entities) {
      if (entity.active === false) continue;

      this.updateEntity(entity, delta, settings);
    }
  }
}

export default MovementSystem;
