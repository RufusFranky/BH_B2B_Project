import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma.js';
import { requireSession, requireRole, AuthedRequest } from '../middleware/auth.js';
import { AccountStatus, AuditActorType, Role } from '@prisma/client';
import { auditLog } from '../utils/audit.js';
import { sendMail } from '../email/mailer.js';
import { config } from '../config.js';

export const adminRouter = Router();

function clientIp(req: any) {
  return (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || null;
}

adminRouter.use(requireSession, requireRole(Role.ADMIN));

adminRouter.get('/admin/dealers', async (_req, res) => {
  const dealers = await prisma.user.findMany({
    where: { role: Role.DEALER },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, tradingId: true, email: true, firstName: true, lastName: true, companyName: true,
      tierBand: true, dispatchMethod: true, status: true, createdAt: true, updatedAt: true
    }
  });
  res.json({ dealers });
});

adminRouter.post('/admin/dealers', async (req: AuthedRequest, res) => {
  const schema = z.object({
    tradingId: z.string().min(1),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    companyName: z.string().optional(),
    tierBand: z.string().optional(),
    dispatchMethod: z.string().optional(),
    status: z.nativeEnum(AccountStatus)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });

  const ip = clientIp(req);
  const ua = req.headers['user-agent'] || null;

  try {
    const dealer = await prisma.user.create({
      data: {
        role: Role.DEALER,
        tradingId: parsed.data.tradingId,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        email: parsed.data.email,
        companyName: parsed.data.companyName,
        tierBand: parsed.data.tierBand,
        dispatchMethod: parsed.data.dispatchMethod,
        status: parsed.data.status
      }
    });

    await auditLog({
      actorType: AuditActorType.ADMIN,
      actorUserId: req.user!.id,
      targetUserId: dealer.id,
      action: 'DEALER_CREATED',
      metadata: { status: dealer.status },
      ip, userAgent: ua
    });

    await auditLog({
      actorType: AuditActorType.ADMIN,
      actorUserId: req.user!.id,
      targetUserId: dealer.id,
      action: 'DEALER_STATUS_SET',
      metadata: { status: dealer.status },
      ip, userAgent: ua
    });

    return res.status(201).json({ dealer });
  } catch (e: any) {
    // Unique email/tradingId constraint
    const msg = (e?.code === 'P2002') ? 'Email/Username already exists.' : 'Unable to create dealer.';
    const field = (e?.meta?.target || []).includes('email') ? 'email' : 'tradingId';
    return res.status(409).json({ error: msg, field });
  }
});

adminRouter.patch('/admin/dealers/:id/status', async (req: AuthedRequest, res) => {
  const schema = z.object({
    status: z.nativeEnum(AccountStatus)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request' });

  const dealerId = req.params.id;
  const ip = clientIp(req);
  const ua = req.headers['user-agent'] || null;

  const dealer = await prisma.user.findUnique({ where: { id: dealerId } });
  if (!dealer || dealer.role !== Role.DEALER) return res.status(404).json({ error: 'Dealer not found' });

  // If setting to ACTIVE: generate temp password and email. If email fails, do not activate.
  if (parsed.data.status === AccountStatus.ACTIVE) {
    const tempPassword = generateTempPassword(14);
    const passwordHash = await bcrypt.hash(tempPassword, 12);

    try {
      await prisma.$transaction(async (tx) => {
        const updated = await tx.user.update({
          where: { id: dealerId },
          data: {
            status: AccountStatus.ACTIVE,
            passwordHash,
            forcePasswordChange: true
          }
        });

        // Issue credentials email (inside transaction; throw to rollback on failure)
        const loginUrl = `${config.webBaseUrl}/login`;
        await sendMail({
          to: updated.email,
          subject: 'Your B2B Portal Credentials',
          html: `<p>Your account has been activated.</p>
                 <p><b>Username:</b> ${updated.email}</p>
                 <p><b>Temporary password:</b> ${tempPassword}</p>
                 <p>Login: <a href="${loginUrl}">${loginUrl}</a></p>
                 <p>You will be required to change your password on first login.</p>`
        });

        await tx.auditLog.createMany({
          data: [
            {
              actorType: AuditActorType.ADMIN,
              actorUserId: req.user!.id,
              targetUserId: dealerId,
              action: 'DEALER_STATUS_SET',
              metadata: { status: AccountStatus.ACTIVE },
              ip, userAgent: ua
            },
            {
              actorType: AuditActorType.SYSTEM,
              targetUserId: dealerId,
              action: 'CREDENTIALS_GENERATED',
              metadata: { username: updated.email },
              ip, userAgent: ua
            },
            {
              actorType: AuditActorType.SYSTEM,
              targetUserId: dealerId,
              action: 'CREDENTIAL_EMAIL_SENT',
              metadata: { to: updated.email },
              ip, userAgent: ua
            }
          ]
        });
      });

      return res.json({ ok: true });
    } catch (e) {
      return res.status(502).json({ error: 'Activation email failed; dealer not activated.' });
    }
  }

  // Otherwise simple status update
  const updated = await prisma.user.update({ where: { id: dealerId }, data: { status: parsed.data.status } });

  await auditLog({
    actorType: AuditActorType.ADMIN,
    actorUserId: req.user!.id,
    targetUserId: dealerId,
    action: 'DEALER_STATUS_SET',
    metadata: { status: updated.status },
    ip, userAgent: ua
  });

  return res.json({ dealer: updated });
});

function generateTempPassword(length: number) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  let out = '';
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
