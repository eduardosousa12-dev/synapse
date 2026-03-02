-- AlterTable
ALTER TABLE "Agent" ADD COLUMN     "personalidadeId" TEXT,
ADD COLUMN     "publicoId" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "offer" TEXT,
ADD COLUMN     "problem" TEXT,
ADD COLUMN     "solution" TEXT;

-- CreateTable
CREATE TABLE "PersonalidadeDna" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "bio" TEXT,
    "brandVoice" TEXT,
    "credentials" TEXT,
    "forbiddenWords" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PersonalidadeDna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PublicoDna" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "idealClientProfile" TEXT,
    "persuasivePremise" TEXT,
    "testimonials" TEXT,
    "keywords" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PublicoDna_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PersonalidadeDna_userId_idx" ON "PersonalidadeDna"("userId");

-- CreateIndex
CREATE INDEX "PublicoDna_userId_idx" ON "PublicoDna"("userId");

-- AddForeignKey
ALTER TABLE "PersonalidadeDna" ADD CONSTRAINT "PersonalidadeDna_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublicoDna" ADD CONSTRAINT "PublicoDna_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Agent" ADD CONSTRAINT "Agent_personalidadeId_fkey" FOREIGN KEY ("personalidadeId") REFERENCES "PersonalidadeDna"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Agent" ADD CONSTRAINT "Agent_publicoId_fkey" FOREIGN KEY ("publicoId") REFERENCES "PublicoDna"("id") ON DELETE SET NULL ON UPDATE CASCADE;
