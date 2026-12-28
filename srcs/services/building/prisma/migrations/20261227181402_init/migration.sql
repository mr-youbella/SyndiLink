-- CreateTable
CREATE TABLE "join_request_apartments" (
    "join_request_id" UUID NOT NULL,
    "apartment_id" UUID NOT NULL,

    CONSTRAINT "join_request_apartments_pkey" PRIMARY KEY ("join_request_id","apartment_id")
);

-- AddForeignKey
ALTER TABLE "join_request_apartments" ADD CONSTRAINT "join_request_apartments_join_request_id_fkey" FOREIGN KEY ("join_request_id") REFERENCES "building_join_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "join_request_apartments" ADD CONSTRAINT "join_request_apartments_apartment_id_fkey" FOREIGN KEY ("apartment_id") REFERENCES "apartments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
