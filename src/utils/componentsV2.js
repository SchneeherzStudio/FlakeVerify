// src/utils/componentsV2.js
/**
 * Discord Message Components V2 Builders
 * Spec-compliant implementation for Discord API Types:
 * - Container: Type 17
 * - Section: Type 9 (with inline accessories like Buttons)
 * - Text Display: Type 10
 * - Separator: Type 14
 * - Flag IS_COMPONENTS_V2: 1 << 15 (32768)
 */

const IS_COMPONENTS_V2 = 1 << 15;

const SeparatorSpacingSize = {
  Small: 1,
  Large: 2,
};

class TextDisplayBuilder {
  constructor(content = '') {
    this.type = 10;
    this.content = content;
  }

  setContent(content) {
    this.content = String(content);
    return this;
  }

  toJSON() {
    return {
      type: 10,
      content: this.content,
    };
  }
}

class SeparatorBuilder {
  constructor() {
    this.type = 14;
    this.divider = true;
    this.spacing = SeparatorSpacingSize.Small;
  }

  setDivider(divider = true) {
    this.divider = Boolean(divider);
    return this;
  }

  setSpacing(spacing = SeparatorSpacingSize.Small) {
    this.spacing = spacing;
    return this;
  }

  toJSON() {
    return {
      type: 14,
      divider: this.divider,
      spacing: this.spacing,
    };
  }
}

class SectionBuilder {
  constructor() {
    this.type = 9;
    this.components = [];
    this.accessory = null;
  }

  addTextDisplay(contentOrBuilder) {
    if (typeof contentOrBuilder === 'string') {
      this.components.push(new TextDisplayBuilder(contentOrBuilder));
    } else {
      this.components.push(contentOrBuilder);
    }
    return this;
  }

  setAccessory(accessory) {
    this.accessory = accessory;
    return this;
  }

  toJSON() {
    const accessoryJson = this.accessory
      ? (typeof this.accessory.toJSON === 'function' ? this.accessory.toJSON() : this.accessory)
      : null;

    return {
      type: 9,
      components: this.components.map(c => (typeof c.toJSON === 'function' ? c.toJSON() : c)),
      ...(accessoryJson ? { accessory: accessoryJson } : {}),
    };
  }
}

class ContainerBuilder {
  constructor() {
    this.type = 17;
    this.accentColor = null;
    this.spoiler = false;
    this.components = [];
  }

  setAccentColor(color) {
    this.accentColor = color;
    return this;
  }

  setSpoiler(spoiler = true) {
    this.spoiler = Boolean(spoiler);
    return this;
  }

  addTextDisplayComponents(...components) {
    for (const comp of components) {
      if (typeof comp === 'string') {
        this.components.push(new TextDisplayBuilder(comp));
      } else {
        this.components.push(comp);
      }
    }
    return this;
  }

  addSeparatorComponents(...components) {
    for (const comp of components) {
      this.components.push(comp);
    }
    return this;
  }

  addSectionComponents(...components) {
    for (const comp of components) {
      this.components.push(comp);
    }
    return this;
  }

  addActionRowComponents(...components) {
    for (const comp of components) {
      this.components.push(comp);
    }
    return this;
  }

  addComponent(component) {
    this.components.push(component);
    return this;
  }

  toJSON() {
    return {
      type: 17,
      ...(this.accentColor !== null ? { accent_color: this.accentColor } : {}),
      ...(this.spoiler ? { spoiler: true } : {}),
      components: this.components.map(c => (typeof c.toJSON === 'function' ? c.toJSON() : c)),
    };
  }
}

/**
 * Recursively counts the total number of components in a component tree
 * (Discord Components V2 enforces a maximum of 40 total components per message).
 * @param {object|Array} node
 * @returns {number}
 */
function countComponents(node) {
  if (!node) return 0;
  if (Array.isArray(node)) {
    return node.reduce((sum, item) => sum + countComponents(item), 0);
  }
  const json = typeof node.toJSON === 'function' ? node.toJSON() : node;
  let total = 1;
  if (Array.isArray(json.components)) {
    for (const child of json.components) {
      total += countComponents(child);
    }
  }
  if (json.accessory) {
    total += countComponents(json.accessory);
  }
  return total;
}

module.exports = {
  IS_COMPONENTS_V2,
  SeparatorSpacingSize,
  TextDisplayBuilder,
  SeparatorBuilder,
  SectionBuilder,
  ContainerBuilder,
  countComponents,
};
