/*
  Warnings:

  - Added the required column `requested_by_id` to the `building_role_transfers` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "building_role_transfers" ADD COLUMN     "requested_by_id" UUID NOT NULL,
ALTER COLUMN "current_holder_id" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "building_role_transfers_requested_by_id_status_idx" ON "building_role_transfers"("requested_by_id", "status");
