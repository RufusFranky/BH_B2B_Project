import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { config } from '../config.js';
import { AuditActorType, AccountStatus, Role } from '@prisma/client';
import { auditLog } from '../utils/audit.js';
import { randomToken, sha256 } from '../utils/crypto.js';
import { sendMail } from '../email/mailer.js';
import { validatePassword } from '../utils/passwordPolicy.js';
import { requireSession, AuthedRequest } from '../middleware/auth.js';
import { loginRateLimiter } from '../middleware/rateLimit.js';

export const authRouter = Router();

function clientIp(req: any) {
  return (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || null;
}

authRouter.post('/auth/login', loginRateLimiter, async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string(),
    role: z.enum(['DEALER', 'ADMIN'])
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request' });

  const { email, password, role } = parsed.data;
  const ip = clientIp(req);
  const ua = req.headers['user-agent'] || null;

  const user = await prisma.user.findUnique({ where: { email } });

  // Generic error for auth failure (no enumeration)
  const genericError = () => res.status(401).json({ error: 'Invalid email or password' });

  if (!user || user.role !== (role as any)) {
    await auditLog({
      actorType: AuditActorType.SYSTEM,
      action: 'LOGIN_ATTEMPT',
      metadata: { email, role, result: 'FAIL_NOUSER_OR_ROLE' },
      ip, userAgent: ua
    });
    return genericError();
  }

  // Status check must occur before password validation
  if (user.status !== AccountStatus.ACTIVE) {
    await auditLog({
      actorType: AuditActorType.SYSTEM,
      targetUserId: user.id,
      action: 'LOGIN_ATTEMPT',
      metadata: { email, role, result: 'FAIL_STATUS', status: user.status },
      ip, userAgent: ua
    });
    const msg =
      user.status === AccountStatus.INACTIVE
        ? 'Account inactive – please contact support.'
        : 'Account awaiting approval.';
    return res.status(403).json({ error: msg, code: 'ACCOUNT_NOT_ACTIVE' });
  }

  if (!user.passwordHash) {
    await auditLog({
      actorType: AuditActorType.SYSTEM,
      targetUserId: user.id,
      action: 'LOGIN_ATTEMPT',
      metadata: { email, role, result: 'FAIL_NOPASSWORD' },
      ip, userAgent: ua
    });
    return genericError();
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  await auditLog({
    actorType: user.role === Role.ADMIN ? AuditActorType.ADMIN : AuditActorType.DEALER,
    actorUserId: user.id,
    targetUserId: user.id,
    action: 'LOGIN_ATTEMPT',
    metadata: { result: ok ? 'SUCCESS' : 'FAIL_BAD_PASSWORD' },
    ip, userAgent: ua
  });

  if (!ok) return genericError();

  // Create session
  const expiresAt = new Date(Date.now() + config.sessionTtlHours * 60 * 60 * 1000);
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      expiresAt,
      ip,
      userAgent: ua
    }
  });

  res.cookie(config.sessionCookieName, session.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/'
  });

  return res.json({
    user: { id: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName, status: user.status },
    mustChangePassword: user.forcePasswordChange
  });
});

authRouter.post('/auth/logout', requireSession, async (req: AuthedRequest, res) => {
  const sid = req.cookies?.[config.sessionCookieName];
  const ip = clientIp(req);
  const ua = req.headers['user-agent'] || null;

  if (sid) {
    await prisma.session.update({ where: { id: sid }, data: { revokedAt: new Date() } });
  }
  res.clearCookie(config.sessionCookieName, { path: '/' });

  if (req.user) {
    await auditLog({
      actorType: req.user.role === Role.ADMIN ? AuditActorType.ADMIN : AuditActorType.DEALER,
      actorUserId: req.user.id,
      targetUserId: req.user.id,
      action: 'LOGOUT',
      ip, userAgent: ua
    });
  }
  return res.json({ ok: true });
});

authRouter.get('/auth/me', requireSession, async (req: AuthedRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  return res.json({
    user: { id: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName, status: user.status, forcePasswordChange: user.forcePasswordChange }
  });
});

authRouter.post('/auth/forgot-password', async (req, res) => {
  const schema = z.object({ email: z.string().email() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request' });

  const { email } = parsed.data;
  const ip = clientIp(req);
  const ua = req.headers['user-agent'] || null;

  const user = await prisma.user.findUnique({ where: { email } });

  // Always return generic message (no enumeration)
  const generic = { ok: true, message: 'If the email exists, a reset link has been sent.' };

  if (!user || user.role !== Role.DEALER || user.status !== AccountStatus.ACTIVE) {
    await auditLog({
      actorType: AuditActorType.SYSTEM,
      action: 'PASSWORD_RESET_REQUEST',
      metadata: { email, result: 'IGNORED_NOUSER_OR_INACTIVE' },
      ip, userAgent: ua
    });
    return res.json(generic);
  }

  // Only one active token allowed
  await prisma.passwordResetToken.deleteMany({
    where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } }
  });

  const token = randomToken(32);
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + config.resetTokenTtlMinutes * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash, expiresAt }
  });

  const resetUrl = `${config.webBaseUrl}/reset-password?token=${encodeURIComponent(token)}`;

  await sendMail({
    to: user.email,
    subject: 'Password Reset',
    html: `<p>You requested a password reset.</p>
           <p>Reset link (expires in ${config.resetTokenTtlMinutes} minutes):</p>
           <p><a href="${resetUrl}">${resetUrl}</a></p>
           <p>If you did not request this, please ignore.</p>`
  });

  await auditLog({
    actorType: AuditActorType.SYSTEM,
    targetUserId: user.id,
    action: 'PASSWORD_RESET_REQUEST',
    metadata: { result: 'SENT' },
    ip, userAgent: ua
  });

  return res.json(generic);
});

authRouter.post('/auth/reset-password', async (req, res) => {
  const schema = z.object({
    token: z.string().min(10),
    newPassword: z.string()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request' });

  const { token, newPassword } = parsed.data;
  const ip = clientIp(req);
  const ua = req.headers['user-agent'] || null;

  const policy = validatePassword(newPassword);
  if (!policy.ok) return res.status(400).json({ error: policy.message });

  const tokenHash = sha256(token);

  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    await auditLog({
      actorType: AuditActorType.SYSTEM,
      action: 'PASSWORD_RESET',
      metadata: { result: 'FAIL_INVALID_TOKEN' },
      ip, userAgent: ua
    });
    return res.status(400).json({ error: 'Invalid or expired token.' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash, forcePasswordChange: false }
    });
    // revoke existing sessions
    await tx.session.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: new Date() } });

    await tx.auditLog.create({
      data: {
        actorType: AuditActorType.SYSTEM,
        targetUserId: record.userId,
        action: 'PASSWORD_RESET',
        metadata: { result: 'SUCCESS' },
        ip, userAgent: ua
      }
    });
  });

  return res.json({ ok: true });
});

authRouter.post('/auth/change-password', requireSession, async (req: AuthedRequest, res) => {
  const schema = z.object({
    currentPassword: z.string(),
    newPassword: z.string(),
    confirmPassword: z.string()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request' });

  const { currentPassword, newPassword, confirmPassword } = parsed.data;
  if (newPassword !== confirmPassword) return res.status(400).json({ error: 'Passwords do not match.' });

  const policy = validatePassword(newPassword);
  if (!policy.ok) return res.status(400).json({ error: policy.message });

  const ip = clientIp(req);
  const ua = req.headers['user-agent'] || null;

  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user || !user.passwordHash) return res.status(400).json({ error: 'Unable to change password.' });

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) {
    await auditLog({
      actorType: req.user!.role === Role.ADMIN ? AuditActorType.ADMIN : AuditActorType.DEALER,
      actorUserId: req.user!.id,
      targetUserId: req.user!.id,
      action: 'PASSWORD_CHANGE',
      metadata: { result: 'FAIL_BAD_CURRENT' },
      ip, userAgent: ua
    });
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: user.id }, data: { passwordHash, forcePasswordChange: false } });
    await tx.auditLog.create({
      data: {
        actorType: req.user!.role === Role.ADMIN ? AuditActorType.ADMIN : AuditActorType.DEALER,
        actorUserId: user.id,
        targetUserId: user.id,
        action: 'PASSWORD_CHANGE',
        metadata: { result: 'SUCCESS' },
        ip, userAgent: ua
      }
    });
  });

  return res.json({ ok: true });
});
