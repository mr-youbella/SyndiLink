-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "BuildingRole" AS ENUM ('owner', 'syndic', 'resident');

-- CreateEnum
CREATE TYPE "MembershipStatus" AS ENUM ('active', 'inactive');

-- CreateEnum
CREATE TYPE "JoinRequestStatus" AS ENUM ('pending', 'accepted', 'rejected', 'cancelled');

-- CreateEnum
CREATE TYPE "RoleTransferStatus" AS ENUM ('pending', 'accepted', 'rejected', 'cancelled');

-- CreateTable
CREATE TABLE "buildings" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "cover_image_url" TEXT,
    "city" VARCHAR(100) NOT NULL,
    "neighborhood" VARCHAR(150) NOT NULL,
    "street_address" VARCHAR(255) NOT NULL,
    "building_number" VARCHAR(50),
    "postal_code" VARCHAR(20),
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "monthly_fee" DECIMAL(10,2) NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "buildings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "building_members" (
    "id" UUID NOT NULL,
    "building_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "role" "BuildingRole" NOT NULL,
    "status" "MembershipStatus" NOT NULL DEFAULT 'active',
    "joined_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "building_members_pkey" PRIMARY KEY ("id")
);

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

-- CreateTable
CREATE TABLE "join_request_apartments" (
    "join_request_id" UUID NOT NULL,
    "apartment_id" UUID NOT NULL,

    CONSTRAINT "join_request_apartments_pkey" PRIMARY KEY ("join_request_id","apartment_id")
);

-- CreateTable
CREATE TABLE "apartments" (
    "id" UUID NOT NULL,
    "building_id" UUID NOT NULL,
    "number" VARCHAR(50) NOT NULL,
    "floor_number" INTEGER NOT NULL DEFAULT 0,
    "external_name" VARCHAR(120),

    CONSTRAINT "apartments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "apartment_members" (
    "apartment_id" UUID NOT NULL,
    "building_member_id" UUID NOT NULL,
    "assigned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "apartment_members_pkey" PRIMARY KEY ("apartment_id","building_member_id")
);

-- CreateTable
CREATE TABLE "notification_preferences" (
    "id" UUID NOT NULL,
    "building_member_id" UUID NOT NULL,
    "announcements" BOOLEAN NOT NULL DEFAULT true,
    "group_chat" BOOLEAN NOT NULL DEFAULT true,
    "private_messages" BOOLEAN NOT NULL DEFAULT true,
    "events" BOOLEAN NOT NULL DEFAULT true,
    "payments" BOOLEAN NOT NULL DEFAULT true,
    "campaigns" BOOLEAN NOT NULL DEFAULT true,
    "maintenance" BOOLEAN NOT NULL DEFAULT true,
    "building_updates" BOOLEAN NOT NULL DEFAULT true,
    "membership_updates" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("id")
);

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
    "requested_by_id" UUID NOT NULL,
    "current_holder_id" UUID,
    "new_holder_id" UUID NOT NULL,
    "role" "BuildingRole" NOT NULL,
    "status" "RoleTransferStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_at" TIMESTAMPTZ(3),

    CONSTRAINT "building_role_transfers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "buildings_code_key" ON "buildings"("code");

-- CreateIndex
CREATE UNIQUE INDEX "building_members_building_id_user_id_key" ON "building_members"("building_id", "user_id");

-- CreateIndex
CREATE INDEX "building_join_requests_building_id_status_idx" ON "building_join_requests"("building_id", "status");

-- CreateIndex
CREATE INDEX "building_join_requests_user_id_status_idx" ON "building_join_requests"("user_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "apartments_building_id_number_key" ON "apartments"("building_id", "number");

-- CreateIndex
CREATE UNIQUE INDEX "notification_preferences_building_member_id_key" ON "notification_preferences"("building_member_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "building_role_transfers_building_id_status_idx" ON "building_role_transfers"("building_id", "status");

-- CreateIndex
CREATE INDEX "building_role_transfers_new_holder_id_status_idx" ON "building_role_transfers"("new_holder_id", "status");

-- CreateIndex
CREATE INDEX "building_role_transfers_requested_by_id_status_idx" ON "building_role_transfers"("requested_by_id", "status");

-- AddForeignKey
ALTER TABLE "building_members" ADD CONSTRAINT "building_members_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "building_join_requests" ADD CONSTRAINT "building_join_requests_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "join_request_apartments" ADD CONSTRAINT "join_request_apartments_join_request_id_fkey" FOREIGN KEY ("join_request_id") REFERENCES "building_join_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "join_request_apartments" ADD CONSTRAINT "join_request_apartments_apartment_id_fkey" FOREIGN KEY ("apartment_id") REFERENCES "apartments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apartments" ADD CONSTRAINT "apartments_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apartment_members" ADD CONSTRAINT "apartment_members_apartment_id_fkey" FOREIGN KEY ("apartment_id") REFERENCES "apartments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apartment_members" ADD CONSTRAINT "apartment_members_building_member_id_fkey" FOREIGN KEY ("building_member_id") REFERENCES "building_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_building_member_id_fkey" FOREIGN KEY ("building_member_id") REFERENCES "building_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "building_role_transfers" ADD CONSTRAINT "building_role_transfers_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

