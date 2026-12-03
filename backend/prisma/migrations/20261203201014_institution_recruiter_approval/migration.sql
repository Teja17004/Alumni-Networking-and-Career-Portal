-- AlterTable
ALTER TABLE "Institution" ADD COLUMN     "approvalStatus" "ApprovalStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "Recruiter" ADD COLUMN     "approvalStatus" "ApprovalStatus" NOT NULL DEFAULT 'PENDING';

-- CreateIndex
CREATE INDEX "Institution_approvalStatus_idx" ON "Institution"("approvalStatus");

-- CreateIndex
CREATE INDEX "Recruiter_approvalStatus_idx" ON "Recruiter"("approvalStatus");
