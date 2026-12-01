const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const logger = require("../helpers/logger");
const seed = require("../data/rooms-seed.json");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

// Precondición de datos: garantiza que existan habitaciones disponibles para
// las búsquedas de disponibilidad, sin depender del contenido previo de la base.
// Crear habitaciones es exclusivo de admin, por eso se siembran directo en MongoDB.
module.exports = async function globalSetup() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI no está definido en .env");

  await mongoose.connect(uri);
  try {
    const rooms = mongoose.connection.collection("rooms");
    for (const room of seed.rooms) {
      await rooms.updateOne(
        { number: room.number },
        {
          $set: { ...room, updatedAt: new Date() },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true },
      );
    }
    logger.info("e2e.seed.rooms", { rooms: seed.rooms.map((r) => r.number) });
  } finally {
    await mongoose.disconnect();
  }
};
