CREATE SCHEMA IF NOT EXISTS "public";

CREATE TYPE "BuildingRole" AS ENUM ('owner', 'syndic', 'resident');
CREATE TYPE "MembershipStatus" AS ENUM ('active', 'inactive');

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

CREATE TABLE "building_members" (
    "id" UUID NOT NULL,
    "building_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "role" "BuildingRole" NOT NULL,
    "status" "MembershipStatus" NOT NULL DEFAULT 'active',
    "joined_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "building_members_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "apartments" (
    "id" UUID NOT NULL,
    "building_id" UUID NOT NULL,
    "number" VARCHAR(50) NOT NULL,
    "floor_number" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "apartments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "apartment_members" (
    "apartment_id" UUID NOT NULL,
    "building_member_id" UUID NOT NULL,
    "assigned_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "apartment_members_pkey" PRIMARY KEY ("apartment_id", "building_member_id")
);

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

CREATE UNIQUE INDEX "buildings_code_key" ON "buildings"("code");
CREATE UNIQUE INDEX "building_members_building_id_user_id_key" ON "building_members"("building_id", "user_id");
CREATE UNIQUE INDEX "apartments_building_id_number_key" ON "apartments"("building_id", "number");
CREATE UNIQUE INDEX "notification_preferences_building_member_id_key" ON "notification_preferences"("building_member_id");

ALTER TABLE "building_members" ADD CONSTRAINT "building_members_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "apartments" ADD CONSTRAINT "apartments_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "apartment_members" ADD CONSTRAINT "apartment_members_apartment_id_fkey" FOREIGN KEY ("apartment_id") REFERENCES "apartments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "apartment_members" ADD CONSTRAINT "apartment_members_building_member_id_fkey" FOREIGN KEY ("building_member_id") REFERENCES "building_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_building_member_id_fkey" FOREIGN KEY ("building_member_id") REFERENCES "building_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;
