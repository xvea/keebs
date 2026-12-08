-- CreateTable
CREATE TABLE "Build" (
    "id" TEXT NOT NULL,
    "buildName" TEXT NOT NULL,
    "baseKit" TEXT NOT NULL,
    "layoutSize" TEXT NOT NULL,
    "mountingStyle" TEXT NOT NULL,
    "switchModel" TEXT NOT NULL,
    "switchType" TEXT NOT NULL,
    "keycapSet" TEXT NOT NULL,
    "soundProfile" TEXT NOT NULL,
    "estimatedCost" INTEGER NOT NULL,
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Build_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Switch" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "manufacturer" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "springWeight" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "isLubed" BOOLEAN NOT NULL DEFAULT false,
    "price" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Switch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Keycap" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "profile" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "kitting" TEXT NOT NULL,
    "isMounted" BOOLEAN NOT NULL DEFAULT false,
    "price" INTEGER NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Keycap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityBuild" (
    "id" TEXT NOT NULL,
    "buildName" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "baseKit" TEXT NOT NULL,
    "layoutSize" TEXT NOT NULL,
    "mounting" TEXT NOT NULL,
    "switchModel" TEXT NOT NULL,
    "keycapSet" TEXT NOT NULL,
    "soundProfile" TEXT NOT NULL,
    "estimatedCost" INTEGER NOT NULL,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunityBuild_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Build_buildName_key" ON "Build"("buildName");

-- CreateIndex
CREATE UNIQUE INDEX "Switch_name_key" ON "Switch"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Keycap_name_key" ON "Keycap"("name");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityBuild_author_buildName_key" ON "CommunityBuild"("author", "buildName");
