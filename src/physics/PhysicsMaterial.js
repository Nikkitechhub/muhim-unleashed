
export class PhysicsMaterial {
  constructor(options = {}) {
    this.name = options.name ?? "default";

    this.friction = Math.max(
      0,
      Math.min(1, options.friction ?? 0.88)
    );

    this.restitution = Math.max(
      0,
      Math.min(1, options.restitution ?? 0)
    );

    this.density = Math.max(
      0.001,
      options.density ?? 1
    );

    this.drag = Math.max(
      0,
      options.drag ?? 0
    );

    this.static = options.static ?? false;
  }

  clone(overrides = {}) {
    return new PhysicsMaterial({
      name: overrides.name ?? this.name,
      friction: overrides.friction ?? this.friction,
      restitution: overrides.restitution ?? this.restitution,
      density: overrides.density ?? this.density,
      drag: overrides.drag ?? this.drag,
      static: overrides.static ?? this.static
    });
  }

  combine(other) {
    return {
      friction: Math.sqrt(
        this.friction * other.friction
      ),

      restitution: Math.max(
        this.restitution,
        other.restitution
      ),

      drag: (this.drag + other.drag) / 2
    };
  }

  applyTo(entity) {
    entity.friction = this.friction;
    entity.restitution = this.restitution;
    entity.drag = this.drag;

    if (this.static) {
      entity.static = true;
      entity.mass = Infinity;
    } else {
      entity.static = false;
      entity.mass = Math.max(
        0.001,
        entity.mass ?? this.density
      );
    }

    return entity;
  }

  toJSON() {
    return {
      name: this.name,
      friction: this.friction,
      restitution: this.restitution,
      density: this.density,
      drag: this.drag,
      static: this.static
    };
  }

  static fromJSON(data) {
    return new PhysicsMaterial(data);
  }

  static presets() {
    return {
      default: new PhysicsMaterial(),

      slippery: new PhysicsMaterial({
        name: "slippery",
        friction: 0.98,
        restitution: 0.1
      }),

      bouncy: new PhysicsMaterial({
        name: "bouncy",
        friction: 0.8,
        restitution: 0.85
      }),

      heavy: new PhysicsMaterial({
        name: "heavy",
        friction: 0.7,
        restitution: 0.05,
        density: 4
      }),

      static: new PhysicsMaterial({
        name: "static",
        friction: 0.9,
        restitution: 0.1,
        static: true
      })
    };
  }
}

export default PhysicsMaterial;
