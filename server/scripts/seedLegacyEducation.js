const CareerMigration = require("../models/CareerMigration");
const Education = require("../models/Education");

const seedLegacyEducation = async () => {
  const migrationKey = "legacy-education-v1";
  const alreadyMigrated = await CareerMigration.exists({ key: migrationKey });

  if (alreadyMigrated) return;

  if ((await Education.countDocuments()) === 0) {
    await Education.insertMany([
      {
        institutionName: "IILM University",
        degree: "B.Tech",
        course: "CSE",
        startYear: 2023,
        endYear: "Present",
      },
      {
        institutionName: "Radhika senior secondry school",
        degree: "Inter",
        course: "",
        startYear: 2022,
        endYear: "2023",
      },
      {
        institutionName: "Radhika senior secondry school",
        degree: "High school",
        course: "",
        startYear: 2020,
        endYear: "2021",
      },
    ]);
  }

  await CareerMigration.create({ key: migrationKey });
};

module.exports = seedLegacyEducation;
