
import Vector2 from "./Vector2.js";

export class CollisionSystem {
  constructor(options = {}) {
    this.options = {
      epsilon: 0.00001,
      resolveOverlaps: true,
      ...options
    };

    this.stats = {
      tests: 0,
      hits: 0,
      resolutions: 0
    };
  }

  resetStats() {
    this.stats.tests = 0;
    this.stats.hits = 0;
    this.stats.resolutions = 0;
  }

  getPosition(entity) {
    return entity.position instanceof Vector2
      ? entity.position
      : Vector2.from(entity.position);
  }

  getRadius(entity) {
    return Math.max(0, entity.radius ?? entity.size ?? 0);
  }

  circleCircle(a, b) {
    this.stats.tests++;

    const positionA = this.getPosition(a);
    const positionB = this.getPosition(b);

    const radiusA = this.getRadius(a);
    const radiusB = this.getRadius(b);

    const radiusSum = radiusA + radiusB;
    const distanceSquared = Vector2.distanceSquared(
      positionA,
      positionB
    );

    if (distanceSquared > radiusSum * radiusSum) {
      return null;
    }

    const distance = Math.sqrt(distanceSquared);

    let normal;

    if (distance > this.options.epsilon) {
      normal = Vector2.subtract(positionB, positionA)
        .divide(distance);
    } else {
      normal = new Vector2(1, 0);
    }

    this.stats.hits++;

    return {
      type: "circle-circle",
      a,
      b,
      normal,
      distance,
      penetration: radiusSum - distance,
      point: Vector2.add(
        positionA,
        Vector2.multiply(normal, radiusA)
      )
    };
  }

  circleRectangle(circle, rectangle) {
    this.stats.tests++;

    const circlePosition = this.getPosition(circle);
    const rectPosition = this.getPosition(rectangle);

    const halfWidth = Math.max(0, rectangle.width / 2);
    const halfHeight = Math.max(0, rectangle.height / 2);

    const nearestX = Math.max(
      rectPosition.x - halfWidth,
      Math.min(circlePosition.x, rectPosition.x + halfWidth)
    );

    const nearestY = Math.max(
      rectPosition.y - halfHeight,
      Math.min(circlePosition.y, rectPosition.y + halfHeight)
    );

    const closest = new Vector2(nearestX, nearestY);

    const difference = Vector2.subtract(
      circlePosition,
      closest
    );

    const distanceSquared = difference.lengthSquared();
    const radius = this.getRadius(circle);

    if (distanceSquared > radius * radius) {
      return null;
    }

    const distance = Math.sqrt(distanceSquared);

    let normal;
    let penetration;

    if (distance > this.options.epsilon) {
      normal = difference.clone().divide(distance);
      penetration = radius - distance;
    } else {
      const left = Math.abs(
        circlePosition.x - (rectPosition.x - halfWidth)
      );

      const right = Math.abs(
        rectPosition.x + halfWidth - circlePosition.x
      );

      const top = Math.abs(
        circlePosition.y - (rectPosition.y - halfHeight)
      );

      const bottom = Math.abs(
        rectPosition.y + halfHeight - circlePosition.y
      );

      const smallest = Math.min(left, right, top, bottom);

      if (smallest === left) {
        normal = new Vector2(-1, 0);
        penetration = radius + left;
      } else if (smallest === right) {
        normal = new Vector2(1, 0);
        penetration = radius + right;
      } else if (smallest === top) {
        normal = new Vector2(0, -1);
        penetration = radius + top;
      } else {
        normal = new Vector2(0, 1);
        penetration = radius + bottom;
      }
    }

    this.stats.hits++;

    return {
      type: "circle-rectangle",
      a: circle,
      b: rectangle,
      normal,
      distance,
      penetration,
      point: closest
    };
  }

  rectangleRectangle(a, b) {
    this.stats.tests++;

    const posA = this.getPosition(a);
    const posB = this.getPosition(b);

    const halfWidthA = a.width / 2;
    const halfHeightA = a.height / 2;

    const halfWidthB = b.width / 2;
    const halfHeightB = b.height / 2;

    const dx = posB.x - posA.x;
    const dy = posB.y - posA.y;

    const overlapX =
      halfWidthA + halfWidthB - Math.abs(dx);

    const overlapY =
      halfHeightA + halfHeightB - Math.abs(dy);

    if (overlapX < 0 || overlapY < 0) {
      return null;
    }

    let normal;
    let penetration;

    if (overlapX < overlapY) {
      normal = new Vector2(dx >= 0 ? 1 : -1, 0);
      penetration = overlapX;
    } else {
      normal = new Vector2(0, dy >= 0 ? 1 : -1);
      penetration = overlapY;
    }

    this.stats.hits++;

    return {
      type: "rectangle-rectangle",
      a,
      b,
      normal,
      penetration,
      point: Vector2.lerp(posA, posB, 0.5)
    };
  }

  test(a, b) {
    const shapeA = a.shape ?? "circle";
    const shapeB = b.shape ?? "circle";

    if (shapeA === "circle" && shapeB === "circle") {
      return this.circleCircle(a, b);
    }

    if (shapeA === "circle" && shapeB === "rectangle") {
      return this.circleRectangle(a, b);
    }

    if (shapeA === "rectangle" && shapeB === "circle") {
      const result = this.circleRectangle(b, a);

      if (!result) return null;

      return {
        ...result,
        a,
        b,
        normal: result.normal.clone().negate()
      };
    }

    return this.rectangleRectangle(a, b);
  }

  resolveStatic(collision, movableEntity) {
    if (!collision || !movableEntity) return;

    const correction = collision.normal
      .clone()
      .multiply(collision.penetration);

    const position = this.getPosition(movableEntity);

    position.subtract(correction);

    if (movableEntity.velocity) {
      const velocity = Vector2.from(movableEntity.velocity);
      const normalSpeed = velocity.dot(collision.normal);

      if (normalSpeed > 0) {
        velocity.subtract(
          collision.normal.clone().multiply(normalSpeed)
        );

        movableEntity.velocity = velocity;
      }
    }

    this.stats.resolutions++;
  }

  resolvePair(collision, inverseMassA = 1, inverseMassB = 1) {
    if (!collision) return;

    const totalInverseMass = inverseMassA + inverseMassB;

    if (totalInverseMass <= 0) return;

    const correction = collision.normal
      .clone()
      .multiply(
        collision.penetration / totalInverseMass
      );

    if (inverseMassA > 0) {
      this.getPosition(collision.a).subtract(
        correction.clone().multiply(inverseMassA)
      );
    }

    if (inverseMassB > 0) {
      this.getPosition(collision.b).add(
        correction.clone().multiply(inverseMassB)
      );
    }

    this.stats.resolutions++;
  }

  getStats() {
    return { ...this.stats };
  }
}

export default CollisionSystem;
