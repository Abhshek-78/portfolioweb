const mongoose = require("mongoose");

const careerMigrationSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },
});

module.exports = mongoose.model("CareerMigration", careerMigrationSchema);
