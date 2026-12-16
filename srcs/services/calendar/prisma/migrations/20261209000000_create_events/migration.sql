CREATE SCHEMA IF NOT EXISTS "public";

CREATE TYPE "EventType" AS ENUM ('meeting', 'maintenance', 'announcement');

CREATE TABLE "events" (
    "id" UUID NOT NULL,
    "building_id" UUID NOT NULL,
    "created_by" UUID NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "type" "EventType" NOT NULL,
    "start_at" TIMESTAMPTZ(6) NOT NULL,
    "end_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "events_building_id_start_at_idx" ON "events"("building_id", "start_at");

ALTER TABLE "events" ADD CONSTRAINT "events_end_after_start" CHECK ("end_at" > "start_at");
