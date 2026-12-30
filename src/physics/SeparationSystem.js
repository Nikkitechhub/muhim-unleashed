
import Vector2 from "./Vector2.js";

export class SeparationSystem {
  constructor(options = {}) {
    this.options = {
      radius: 70,
      strength: 1,
      maxForce: 180,
      ...options
    };
  }

  calculate(entity, neighbors, options = {}) {
    const radius = options.radius ?? this.options.radius;
    const strength = options.strength ?? this.options.strength;
    const maxForce = options.maxForce ?? this.options.maxForce;

    const position = Vector2.from(entity.position);
    const steering = Vector2.zero();

    let count = 0;

    for (const neighbor of neighbors) {
      if (!neighbor || neighbor === entity) continue;
      if (neighbor.active === false) continue;

      const difference = Vector2.subtract(
        position,
        Vector2.from(neighbor.position)
      );

      const distanceSquared = difference.lengthSquared();

      if (distanceSquared <= 0.000001) continue;
      if (distanceSquared >= radius * radius) continue;

      const distance = Math.sqrt(distanceSquared);

      difference.normalize().divide(distance);
      steering.add(difference);

      count++;
    }

    if (count === 0) return Vector2.zero();

    steering.divide(count);

    if (!steering.isZero()) {
      steering.normalize().multiply(maxForce);
      steering.subtract(
        Vector2.from(entity.velocity ?? Vector2.zero())
      );
      steering.limit(maxForce);
      steering.multiply(strength);
    }

    return steering;
  }

  apply(entity, neighbors, delta, options = {}) {
    if (!entity.velocity || !Number.isFinite(delta) || delta <= 0) {
      return Vector2.zero();
    }

    const force = this.calculate(entity, neighbors, options);

    entity.velocity.add(force.multiply(delta));

    const maxSpeed = options.maxSpeed ?? entity.maxSpeed;

    if (Number.isFinite(maxSpeed)) {
      entity.velocity.limit(maxSpeed);
    }

    return force;
  }

  calculateAll(entities, options = {}) {
    const results = new Map();

    for (const entity of entities) {
      if (!entity || entity.active === false) continue;

      const neighbors = entities.filter(
        candidate => candidate !== entity
      );

      results.set(
        entity,
        this.calculate(entity, neighbors, options)
      );
    }

    return results;
  }
}

export default SeparationSystem;
