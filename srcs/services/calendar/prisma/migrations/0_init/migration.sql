-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('meeting', 'maintenance', 'announcement');

-- CreateTable
CREATE TABLE "events" (
    "id" UUID NOT NULL,
    "building_id" UUID NOT NULL,
    "created_by" UUID NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "type" "EventType" NOT NULL,
    "start_at" TIMESTAMPTZ(3) NOT NULL,
    "end_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "events_building_id_start_at_idx" ON "events"("building_id", "start_at");


ALTER TABLE "events" ADD CONSTRAINT "events_end_after_start" CHECK ("end_at" > "start_at");
