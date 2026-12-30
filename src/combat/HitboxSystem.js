export default class HitboxSystem {
  constructor() {
    this.hitboxes = new Map();
    this.nextId = 1;
  }

  create(ownerId, x, y, width, height) {
    const id = this.nextId++;

    this.hitboxes.set(id, {
      id,
      ownerId,
      x,
      y,
      width,
      height,
      active: true
    });

    return id;
  }

  update(id, position) {
    const hitbox = this.hitboxes.get(id);

    if (!hitbox) return false;

    hitbox.x = position.x;
    hitbox.y = position.y;

    return true;
  }

  intersects(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  checkCollisions() {
    const hits = [];
    const boxes = [...this.hitboxes.values()];

    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];

        if (!a.active || !b.active) continue;
        if (a.ownerId === b.ownerId) continue;

        if (this.intersects(a, b)) {
          hits.push({
            first: a,
            second: b
          });
        }
      }
    }

    return hits;
  }

  remove(id) {
    return this.hitboxes.delete(id);
  }

  clear() {
    this.hitboxes.clear();
  }

  destroy() {
    this.clear();
  }
}
