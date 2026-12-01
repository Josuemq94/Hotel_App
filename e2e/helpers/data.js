const { randomUUID } = require("crypto");
const messages = require("../data/messages.json");

function uniqueEmail() {
  return `qa-${randomUUID()}@hotelpuravida.test`;
}

function materialize(value, replacements = {}) {
  const values = { uniqueEmail: uniqueEmail(), ...replacements };
  if (typeof value === "string") {
    return value.replace(/\{\{(\w+)\}\}/g, (match, key) =>
      Object.prototype.hasOwnProperty.call(values, key) ? values[key] : match,
    );
  }
  if (Array.isArray(value)) {
    return value.map((item) => materialize(item, values));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        materialize(item, values),
      ]),
    );
  }
  return value;
}

function resolveMessage(key) {
  if (!key) return key;
  const value = key.split(".").reduce((current, part) => current?.[part], messages);
  if (typeof value !== "string") {
    throw new Error(`No existe el mensaje configurado: ${key}`);
  }
  return value;
}

module.exports = { materialize, resolveMessage, uniqueEmail };
