import { AuditActorType } from '@prisma/client';
import { prisma } from '../prisma.js';

type AuditParams = {
  actorType: AuditActorType;
  actorUserId?: string | null;
  targetUserId?: string | null;
  action: string;
  metadata?: any;
  ip?: string | null;
  userAgent?: string | null;
};

export async function auditLog(p: AuditParams) {
  await prisma.auditLog.create({
    data: {
      actorType: p.actorType,
      actorUserId: p.actorUserId ?? null,
      targetUserId: p.targetUserId ?? null,
      action: p.action,
      metadata: p.metadata ?? undefined,
      ip: p.ip ?? null,
      userAgent: p.userAgent ?? null
    }
  });
}
