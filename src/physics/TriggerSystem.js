
import Vector2 from "./Vector2.js";

export class TriggerSystem {
  constructor() {
    this.triggers = new Map();
    this.previousOverlaps = new Map();
  }

  add(trigger) {
    if (!trigger?.id || !trigger.position) {
      throw new Error("Trigger requires an id and position.");
    }

    this.triggers.set(trigger.id, {
      ...trigger,
      active: trigger.active !== false,
      radius: Math.max(0, trigger.radius ?? 50)
    });

    return this.triggers.get(trigger.id);
  }

  remove(id) {
    this.previousOverlaps.delete(id);
    return this.triggers.delete(id);
  }

  clear() {
    this.triggers.clear();
    this.previousOverlaps.clear();
  }

  isInside(trigger, entity) {
    const triggerPosition = Vector2.from(trigger.position);
    const entityPosition = Vector2.from(entity.position);

    const entityRadius = entity.radius ?? entity.size ?? 0;
    const combinedRadius = trigger.radius + entityRadius;

    return Vector2.distanceSquared(
      triggerPosition,
      entityPosition
    ) <= combinedRadius * combinedRadius;
  }

  update(entities) {
    const events = [];

    for (const trigger of this.triggers.values()) {
      if (!trigger.active) continue;

      let currentOverlaps = this.previousOverlaps.get(trigger.id);

      if (!currentOverlaps) {
        currentOverlaps = new Set();
      }

      const nextOverlaps = new Set();

      for (const entity of entities) {
        if (!entity || entity.active === false) continue;
        if (entity.id === trigger.id) continue;

        if (
          trigger.filter &&
          !trigger.filter(entity)
        ) {
          continue;
        }

        if (this.isInside(trigger, entity)) {
          nextOverlaps.add(entity.id);

          if (!currentOverlaps.has(entity.id)) {
            events.push({
              type: "enter",
              trigger,
              entity
            });

            trigger.onEnter?.(entity);
          } else {
            trigger.onStay?.(entity);
          }
        }
      }

      for (const previousId of currentOverlaps) {
        if (!nextOverlaps.has(previousId)) {
          const entity = entities.find(
            item => item?.id === previousId
          );

          if (entity) {
            events.push({
              type: "exit",
              trigger,
              entity
            });

            trigger.onExit?.(entity);
          }
        }
      }

      this.previousOverlaps.set(trigger.id, nextOverlaps);
    }

    return events;
  }

  get(id) {
    return this.triggers.get(id) ?? null;
  }

  getAll() {
    return [...this.triggers.values()];
  }
}

export default TriggerSystem;
