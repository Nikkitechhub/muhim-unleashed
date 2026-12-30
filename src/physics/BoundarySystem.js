
import Vector2 from "./Vector2.js";

export class BoundarySystem {
  constructor(bounds) {
    this.setBounds(
      bounds?.left ?? 0,
      bounds?.top ?? 0,
      bounds?.right ?? 1200,
      bounds?.bottom ?? 800
    );
  }

  setBounds(left, top, right, bottom) {
    if (right <= left || bottom <= top) {
      throw new Error("Invalid boundary dimensions.");
    }

    this.bounds = { left, top, right, bottom };
  }

  getEntityRadius(entity) {
    return Math.max(0, entity.radius ?? entity.size ?? 0);
  }

  contains(entity, padding = 0) {
    const radius = this.getEntityRadius(entity) + padding;
    const position = entity.position;

    return (
      position.x - radius >= this.bounds.left &&
      position.x + radius <= this.bounds.right &&
      position.y - radius >= this.bounds.top &&
      position.y + radius <= this.bounds.bottom
    );
  }

  clamp(entity, padding = 0) {
    const radius = this.getEntityRadius(entity) + padding;
    const position = entity.position;

    const minX = this.bounds.left + radius;
    const maxX = this.bounds.right - radius;
    const minY = this.bounds.top + radius;
    const maxY = this.bounds.bottom - radius;

    const previous = position.clone
      ? position.clone()
      : Vector2.from(position);

    position.x = Math.max(minX, Math.min(maxX, position.x));
    position.y = Math.max(minY, Math.min(maxY, position.y));

    const changed =
      previous.x !== position.x ||
      previous.y !== position.y;

    return {
      changed,
      previous,
      position: Vector2.from(position)
    };
  }

  reflect(entity, restitution = 0.5) {
    const result = this.clamp(entity);

    if (!result.changed || !entity.velocity) {
      return result;
    }

    const velocity = entity.velocity;
    const radius = this.getEntityRadius(entity);

    if (entity.position.x <= this.bounds.left + radius) {
      velocity.x = Math.abs(velocity.x) * restitution;
    } else if (
      entity.position.x >= this.bounds.right - radius
    ) {
      velocity.x = -Math.abs(velocity.x) * restitution;
    }

    if (entity.position.y <= this.bounds.top + radius) {
      velocity.y = Math.abs(velocity.y) * restitution;
    } else if (
      entity.position.y >= this.bounds.bottom - radius
    ) {
      velocity.y = -Math.abs(velocity.y) * restitution;
    }

    return result;
  }

  getNearestPoint(position, padding = 0) {
    return new Vector2(
      Math.max(
        this.bounds.left + padding,
        Math.min(this.bounds.right - padding, position.x)
      ),
      Math.max(
        this.bounds.top + padding,
        Math.min(this.bounds.bottom - padding, position.y)
      )
    );
  }

  getCenter() {
    return new Vector2(
      (this.bounds.left + this.bounds.right) / 2,
      (this.bounds.top + this.bounds.bottom) / 2
    );
  }

  getSize() {
    return new Vector2(
      this.bounds.right - this.bounds.left,
      this.bounds.bottom - this.bounds.top
    );
  }

  getBounds() {
    return { ...this.bounds };
  }
}

export default BoundarySystem;
