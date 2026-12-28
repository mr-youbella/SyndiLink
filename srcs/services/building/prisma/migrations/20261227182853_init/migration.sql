-- CreateEnum
CREATE TYPE "RoleTransferStatus" AS ENUM ('pending', 'accepted', 'rejected', 'cancelled');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "username" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(30),
    "avatar_url" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "building_role_transfers" (
    "id" UUID NOT NULL,
    "building_id" UUID NOT NULL,
    "current_holder_id" UUID NOT NULL,
    "new_holder_id" UUID NOT NULL,
    "role" "BuildingRole" NOT NULL,
    "leave_building" BOOLEAN NOT NULL DEFAULT false,
    "status" "RoleTransferStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_at" TIMESTAMPTZ(3),

    CONSTRAINT "building_role_transfers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "building_role_transfers_building_id_status_idx" ON "building_role_transfers"("building_id", "status");

-- CreateIndex
CREATE INDEX "building_role_transfers_new_holder_id_status_idx" ON "building_role_transfers"("new_holder_id", "status");

-- AddForeignKey
ALTER TABLE "building_role_transfers" ADD CONSTRAINT "building_role_transfers_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
