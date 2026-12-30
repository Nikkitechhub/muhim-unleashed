
export class Vector2 {
  constructor(x = 0, y = 0) {
    this.x = Number.isFinite(x) ? x : 0;
    this.y = Number.isFinite(y) ? y : 0;
  }

  static zero() {
    return new Vector2(0, 0);
  }

  static from(value) {
    if (value instanceof Vector2) {
      return value.clone();
    }

    return new Vector2(value?.x ?? 0, value?.y ?? 0);
  }

  static add(a, b) {
    return new Vector2(a.x + b.x, a.y + b.y);
  }

  static subtract(a, b) {
    return new Vector2(a.x - b.x, a.y - b.y);
  }

  static multiply(vector, scalar) {
    return new Vector2(vector.x * scalar, vector.y * scalar);
  }

  static dot(a, b) {
    return a.x * b.x + a.y * b.y;
  }

  static distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  static distanceSquared(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return dx * dx + dy * dy;
  }

  static lerp(a, b, t) {
    const amount = Math.max(0, Math.min(1, t));

    return new Vector2(
      a.x + (b.x - a.x) * amount,
      a.y + (b.y - a.y) * amount
    );
  }

  clone() {
    return new Vector2(this.x, this.y);
  }

  set(x, y) {
    this.x = Number.isFinite(x) ? x : 0;
    this.y = Number.isFinite(y) ? y : 0;
    return this;
  }

  copy(vector) {
    this.x = vector.x;
    this.y = vector.y;
    return this;
  }

  add(vector) {
    this.x += vector.x;
    this.y += vector.y;
    return this;
  }

  subtract(vector) {
    this.x -= vector.x;
    this.y -= vector.y;
    return this;
  }

  multiply(scalar) {
    this.x *= scalar;
    this.y *= scalar;
    return this;
  }

  divide(scalar) {
    if (Math.abs(scalar) < Number.EPSILON) {
      return this;
    }

    this.x /= scalar;
    this.y /= scalar;
    return this;
  }

  negate() {
    this.x = -this.x;
    this.y = -this.y;
    return this;
  }

  lengthSquared() {
    return this.x * this.x + this.y * this.y;
  }

  length() {
    return Math.hypot(this.x, this.y);
  }

  normalize() {
    const magnitude = this.length();

    if (magnitude > Number.EPSILON) {
      this.x /= magnitude;
      this.y /= magnitude;
    }

    return this;
  }

  setLength(length) {
    return this.normalize().multiply(Math.max(0, length));
  }

  limit(maxLength) {
    const maxSquared = maxLength * maxLength;

    if (this.lengthSquared() > maxSquared) {
      this.setLength(maxLength);
    }

    return this;
  }

  distanceTo(vector) {
    return Vector2.distance(this, vector);
  }

  distanceSquaredTo(vector) {
    return Vector2.distanceSquared(this, vector);
  }

  dot(vector) {
    return Vector2.dot(this, vector);
  }

  perpendicular() {
    return new Vector2(-this.y, this.x);
  }

  rotate(radians) {
    const cosine = Math.cos(radians);
    const sine = Math.sin(radians);

    const x = this.x * cosine - this.y * sine;
    const y = this.x * sine + this.y * cosine;

    this.x = x;
    this.y = y;

    return this;
  }

  angle() {
    return Math.atan2(this.y, this.x);
  }

  angleTo(vector) {
    return Math.atan2(
      vector.y - this.y,
      vector.x - this.x
    );
  }

  equals(vector, epsilon = 0.000001) {
    return (
      Math.abs(this.x - vector.x) <= epsilon &&
      Math.abs(this.y - vector.y) <= epsilon
    );
  }

  isZero(epsilon = 0.000001) {
    return this.lengthSquared() <= epsilon * epsilon;
  }

  clamp(minX, minY, maxX, maxY) {
    this.x = Math.max(minX, Math.min(maxX, this.x));
    this.y = Math.max(minY, Math.min(maxY, this.y));

    return this;
  }

  toObject() {
    return {
      x: this.x,
      y: this.y
    };
  }

  toArray() {
    return [this.x, this.y];
  }
}

export default Vector2;
