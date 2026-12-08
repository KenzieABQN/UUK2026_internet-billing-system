/*
  Warnings:

  - A unique constraint covering the columns `[subscription_id,period_month,period_year]` on the table `billings` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "billings_subscription_id_period_month_period_year_key" ON "billings"("subscription_id", "period_month", "period_year");
