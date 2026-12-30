import Vector2 from "../physics/Vector2.js";

export default class Entity {
  constructor(options = {}) {
    this.id = options.id ??
      `entity_${Math.random().toString(36).slice(2, 10)}`;

    this.position = new Vector2(
      options.x ?? 0,
      options.y ?? 0
    );

    this.velocity = new Vector2(0, 0);

    this.width = options.width ?? 32;
    this.height = options.height ?? 32;

    this.speed = options.speed ?? 150;
    this.rotation = 0;

    this.active = true;
    this.visible = true;
    this.destroyed = false;

    this.color = options.color ?? "#ffffff";
    this.type = options.type ?? "entity";

    this.age = 0;
    this.tags = new Set(options.tags ?? []);
  }

  update(delta) {
    if (!this.active || this.destroyed) return;

    this.age += delta;

    this.position.x += this.velocity.x * delta;
    this.position.y += this.velocity.y * delta;
  }

  setPosition(x, y) {
    this.position.set(x, y);
  }

  setVelocity(x, y) {
    this.velocity.set(x, y);
  }

  move(direction, delta) {
    this.position.x += direction.x * this.speed * delta;
    this.position.y += direction.y * this.speed * delta;
  }

  distanceTo(entity) {
    const dx = entity.position.x - this.position.x;
    const dy = entity.position.y - this.position.y;

    return Math.hypot(dx, dy);
  }

  addTag(tag) {
    this.tags.add(tag);
  }

  hasTag(tag) {
    return this.tags.has(tag);
  }

  removeTag(tag) {
    return this.tags.delete(tag);
  }

  getBounds() {
    return {
      x: this.position.x - this.width / 2,
      y: this.position.y - this.height / 2,
      width: this.width,
      height: this.height
    };
  }

  render(ctx) {
    if (!this.visible || this.destroyed) return;

    ctx.save();

    ctx.translate(
      this.position.x,
      this.position.y
    );

    ctx.rotate(this.rotation);

    ctx.fillStyle = this.color;

    ctx.fillRect(
      -this.width / 2,
      -this.height / 2,
      this.width,
      this.height
    );

    ctx.restore();
  }

  destroy() {
    this.active = false;
    this.visible = false;
    this.destroyed = true;

    this.velocity.set(0, 0);
  }
}
