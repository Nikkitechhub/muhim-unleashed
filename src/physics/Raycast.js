
import Vector2 from "./Vector2.js";

export class Raycast {
  static intersectCircle(origin, direction, maxDistance, circle) {
    const center = Vector2.from(circle.position);
    const radius = circle.radius ?? circle.size ?? 0;

    const offset = Vector2.subtract(origin, center);

    const a = direction.dot(direction);
    const b = 2 * offset.dot(direction);
    const c = offset.dot(offset) - radius * radius;

    const discriminant = b * b - 4 * a * c;

    if (discriminant < 0 || a <= 0) return null;

    const root = Math.sqrt(discriminant);

    const t1 = (-b - root) / (2 * a);
    const t2 = (-b + root) / (2 * a);

    let distance = t1 >= 0 ? t1 : t2;

    if (distance < 0 || distance > maxDistance) {
      return null;
    }

    const point = origin.clone().add(
      direction.clone().multiply(distance)
    );

    const normal = Vector2.subtract(point, center).normalize();

    return {
      entity: circle,
      distance,
      point,
      normal
    };
  }

  static intersectRectangle(origin, direction, maxDistance, rectangle) {
    const position = Vector2.from(rectangle.position);

    const halfWidth = rectangle.width / 2;
    const halfHeight = rectangle.height / 2;

    const minX = position.x - halfWidth;
    const maxX = position.x + halfWidth;
    const minY = position.y - halfHeight;
    const maxY = position.y + halfHeight;

    let tMin = 0;
    let tMax = maxDistance;
    let normal = Vector2.zero();

    if (Math.abs(direction.x) < 1e-8) {
      if (origin.x < minX || origin.x > maxX) return null;
    } else {
      const inverseX = 1 / direction.x;
      let near = (minX - origin.x) * inverseX;
      let far = (maxX - origin.x) * inverseX;

      let axisNormal = new Vector2(-1, 0);

      if (near > far) {
        [near, far] = [far, near];
        axisNormal = new Vector2(1, 0);
      }

      if (near > tMin) {
        tMin = near;
        normal = axisNormal;
      }

      tMax = Math.min(tMax, far);

      if (tMin > tMax) return null;
    }

    if (Math.abs(direction.y) < 1e-8) {
      if (origin.y < minY || origin.y > maxY) return null;
    } else {
      const inverseY = 1 / direction.y;
      let near = (minY - origin.y) * inverseY;
      let far = (maxY - origin.y) * inverseY;

      let axisNormal = new Vector2(0, -1);

      if (near > far) {
        [near, far] = [far, near];
        axisNormal = new Vector2(0, 1);
      }

      if (near > tMin) {
        tMin = near;
        normal = axisNormal;
      }

      tMax = Math.min(tMax, far);

      if (tMin > tMax) return null;
    }

    if (tMin < 0 || tMin > maxDistance) return null;

    return {
      entity: rectangle,
      distance: tMin,
      point: origin.clone().add(
        direction.clone().multiply(tMin)
      ),
      normal
    };
  }

  static cast(origin, direction, maxDistance, entities, filter = null) {
    const normalizedDirection = Vector2.from(direction).normalize();

    if (normalizedDirection.isZero()) return null;

    let closest = null;

    for (const entity of entities) {
      if (!entity || entity.active === false) continue;
      if (filter && !filter(entity)) continue;

      let hit = null;

      if (entity.shape === "rectangle") {
        hit = this.intersectRectangle(
          origin,
          normalizedDirection,
          maxDistance,
          entity
        );
      } else {
        hit = this.intersectCircle(
          origin,
          normalizedDirection,
          maxDistance,
          entity
        );
      }

      if (hit && (!closest || hit.distance < closest.distance)) {
        closest = hit;
      }
    }

    return closest;
  }

  static castAll(origin, direction, maxDistance, entities, filter = null) {
    const normalizedDirection = Vector2.from(direction).normalize();

    if (normalizedDirection.isZero()) return [];

    const hits = [];

    for (const entity of entities) {
      if (!entity || entity.active === false) continue;
      if (filter && !filter(entity)) continue;

      const hit = entity.shape === "rectangle"
        ? this.intersectRectangle(
            origin,
            normalizedDirection,
            maxDistance,
            entity
          )
        : this.intersectCircle(
            origin,
            normalizedDirection,
            maxDistance,
            entity
          );

      if (hit) hits.push(hit);
    }

    return hits.sort((a, b) => a.distance - b.distance);
  }
}

export default Raycast;
