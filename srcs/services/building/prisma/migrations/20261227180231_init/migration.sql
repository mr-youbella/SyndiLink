-- CreateEnum
CREATE TYPE "JoinRequestStatus" AS ENUM ('pending', 'accepted', 'rejected', 'cancelled');

-- CreateTable
CREATE TABLE "building_join_requests" (
    "id" UUID NOT NULL,
    "building_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "status" "JoinRequestStatus" NOT NULL DEFAULT 'pending',
    "reviewed_by" UUID,
    "reviewed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "building_join_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "building_join_requests_building_id_status_idx" ON "building_join_requests"("building_id", "status");

-- CreateIndex
CREATE INDEX "building_join_requests_user_id_status_idx" ON "building_join_requests"("user_id", "status");

-- AddForeignKey
ALTER TABLE "building_join_requests" ADD CONSTRAINT "building_join_requests_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
