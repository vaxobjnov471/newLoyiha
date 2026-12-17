const sequelize = require("../config/database");

async function migrate() {
  try {
    await sequelize.authenticate();
    await sequelize.transaction(async (transaction) => {
      const statements = [
        'ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "customerId" INTEGER',
        'ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "carId" INTEGER',
        'ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "plan" VARCHAR(50) NOT NULL DEFAULT \'free\'',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "sellerId" INTEGER',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "title" VARCHAR(255)',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "bodyType" VARCHAR(30) NOT NULL DEFAULT \'sedan\'',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "city" VARCHAR(100)',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "address" VARCHAR(255)',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "landmark" VARCHAR(255)',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "contactPhone" VARCHAR(30)',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "contactName" VARCHAR(100)',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "contactMethods" JSONB NOT NULL DEFAULT \'[]\'::jsonb',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "negotiable" BOOLEAN NOT NULL DEFAULT true',
        'ALTER TABLE "cars" ADD COLUMN IF NOT EXISTS "exchangePossible" BOOLEAN NOT NULL DEFAULT false',
        'ALTER TABLE "cart_items" ADD COLUMN IF NOT EXISTS "quantity" INTEGER NOT NULL DEFAULT 1',
        'ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "provider" VARCHAR(50) NOT NULL DEFAULT \'none\'',
        'ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "providerReference" VARCHAR(255)',
      ];

      for (const statement of statements) {
        await sequelize.query(statement, { transaction });
      }

      await sequelize.query(
        'UPDATE "cars" SET "title" = CONCAT("brand", \' \', "model") WHERE "title" IS NULL',
        { transaction }
      );
      await sequelize.query(
        'UPDATE "cars" SET "city" = \'Toshkent\' WHERE "city" IS NULL',
        { transaction }
      );
      await sequelize.query(
        'ALTER TABLE "cars" ALTER COLUMN "title" SET NOT NULL',
        { transaction }
      );
      await sequelize.query(
        'ALTER TABLE "cars" ALTER COLUMN "city" SET NOT NULL',
        { transaction }
      );

      const [sellerForeignKey] = await sequelize.query(
        `SELECT 1 FROM pg_constraint WHERE conname = 'cars_sellerId_fkey'`
      );
      if (sellerForeignKey.length === 0) {
        await sequelize.query(
          'ALTER TABLE "cars" ADD CONSTRAINT "cars_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "users" ("id") ON DELETE SET NULL',
          { transaction }
        );
      }
    });

    const uniqueIndexes = [
      {
        table: "users",
        columns: '"email"',
        index: "users_email_unique",
      },
      {
        table: "cart_items",
        columns: '"userId", "carId"',
        index: "cart_items_user_car_unique",
      },
      {
        table: "favorites",
        columns: '"userId", "carId"',
        index: "favorites_user_car_unique",
      },
    ];

    for (const item of uniqueIndexes) {
      const [duplicates] = await sequelize.query(
        `SELECT 1 FROM "${item.table}" GROUP BY ${item.columns} HAVING COUNT(*) > 1 LIMIT 1`
      );
      if (duplicates.length === 0) {
        await sequelize.query(
          `CREATE UNIQUE INDEX IF NOT EXISTS "${item.index}" ON "${item.table}" (${item.columns})`
        );
      } else {
        console.warn(
          `Skipped ${item.index}: duplicate rows already exist. Resolve them before adding this constraint.`
        );
      }
    }

    const { syncMissingTables } = require("../models");
    await syncMissingTables();
    console.log("Existing schema is compatible and missing tables are ready.");
  } finally {
    await sequelize.close();
  }
}

migrate().catch((error) => {
  console.error("Unable to migrate the existing database schema:", error);
  process.exitCode = 1;
});
