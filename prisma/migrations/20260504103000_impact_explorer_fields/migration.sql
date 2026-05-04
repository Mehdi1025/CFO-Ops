-- AlterTable
ALTER TABLE "Report" ADD COLUMN "impactScore" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Report" ADD COLUMN "impactRationale" TEXT;
ALTER TABLE "Report" ADD COLUMN "technicalDebt" BOOLEAN NOT NULL DEFAULT false;
