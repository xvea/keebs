-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- Insert default demo user for existing seeded records (password will be updated/verified by seed.ts)
INSERT INTO "users" ("id", "name", "email", "password", "createdAt", "updatedAt")
VALUES (
    'cmm_demo_surya_keebs_user',
    'Surya Pradipta',
    'surya@keebs.dev',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT ("email") DO NOTHING;

-- DropIndex
DROP INDEX IF EXISTS "Build_buildName_key";
DROP INDEX IF EXISTS "Keycap_name_key";
DROP INDEX IF EXISTS "Switch_name_key";

-- AlterTable Build
ALTER TABLE "Build" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Build" ADD COLUMN "likes" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Build" ADD COLUMN "userId" TEXT;
UPDATE "Build" SET "userId" = (SELECT "id" FROM "users" WHERE "email" = 'surya@keebs.dev' LIMIT 1) WHERE "userId" IS NULL;
ALTER TABLE "Build" ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable Switch
ALTER TABLE "Switch" ADD COLUMN "userId" TEXT;
UPDATE "Switch" SET "userId" = (SELECT "id" FROM "users" WHERE "email" = 'surya@keebs.dev' LIMIT 1) WHERE "userId" IS NULL;
ALTER TABLE "Switch" ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable Keycap
ALTER TABLE "Keycap" ADD COLUMN "userId" TEXT;
UPDATE "Keycap" SET "userId" = (SELECT "id" FROM "users" WHERE "email" = 'surya@keebs.dev' LIMIT 1) WHERE "userId" IS NULL;
ALTER TABLE "Keycap" ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable CommunityBuild
ALTER TABLE "CommunityBuild" ADD COLUMN "userId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Build_userId_buildName_key" ON "Build"("userId", "buildName");
CREATE UNIQUE INDEX "Keycap_userId_name_key" ON "Keycap"("userId", "name");
CREATE UNIQUE INDEX "Switch_userId_name_key" ON "Switch"("userId", "name");

-- AddForeignKey
ALTER TABLE "Build" ADD CONSTRAINT "Build_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Switch" ADD CONSTRAINT "Switch_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Keycap" ADD CONSTRAINT "Keycap_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CommunityBuild" ADD CONSTRAINT "CommunityBuild_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
