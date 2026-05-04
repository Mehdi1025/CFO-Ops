-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Report" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "content" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "developer" TEXT NOT NULL DEFAULT 'legacy',
    "estimatedTime" INTEGER NOT NULL DEFAULT 0,
    "expectedAiTime" INTEGER NOT NULL DEFAULT 0,
    "energyLevel" INTEGER NOT NULL DEFAULT 100,
    "fatigueState" TEXT NOT NULL DEFAULT 'calm',
    "nightCommits" INTEGER NOT NULL DEFAULT 0,
    "healthRecommendation" TEXT
);
INSERT INTO "new_Report" ("content", "date", "developer", "estimatedTime", "expectedAiTime", "id", "score", "status") SELECT "content", "date", "developer", "estimatedTime", "expectedAiTime", "id", "score", "status" FROM "Report";
DROP TABLE "Report";
ALTER TABLE "new_Report" RENAME TO "Report";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
