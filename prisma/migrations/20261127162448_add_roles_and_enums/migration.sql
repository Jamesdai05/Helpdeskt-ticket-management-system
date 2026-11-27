-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('LOW', 'MIDEUM', 'HIGH');

-- CreateEnum
CREATE TYPE "status" AS ENUM ('OPEN', 'CLOSE');

-- CreateIndex
CREATE INDEX "Ticket_userId_idx" ON "Ticket"("userId");
