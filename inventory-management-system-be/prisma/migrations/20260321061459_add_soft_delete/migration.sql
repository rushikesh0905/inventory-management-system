-- CreateEnum
CREATE TYPE "AssetType" AS ENUM ('HARDWARE', 'SOFTWARE');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "assetType" "AssetType" NOT NULL DEFAULT 'HARDWARE',
ADD COLUMN     "expiryDate" TIMESTAMP(3),
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "licenseCount" INTEGER,
ADD COLUMN     "licenseType" TEXT,
ADD COLUMN     "startDate" TIMESTAMP(3),
ALTER COLUMN "serialNumber" DROP NOT NULL;
