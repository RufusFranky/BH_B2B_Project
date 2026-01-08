import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma.js';
import { Role } from '@prisma/client';
import { config } from '../config.js';

export type AuthedRequest = Request & { user?: { id: string; role: Role } };

export async function requireSession(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const sid = req.cookies?.[config.sessionCookieName];
    if (!sid) return res.status(401).json({ error: 'Not authenticated' });

    const session = await prisma.session.findUnique({ where: { id: sid }, include: { user: true } });
    if (!session) return res.status(401).json({ error: 'Not authenticated' });
    if (session.revokedAt) return res.status(401).json({ error: 'Session revoked' });
    if (session.expiresAt.getTime() < Date.now()) return res.status(401).json({ error: 'Session expired' });

    req.user = { id: session.userId, role: session.user.role };
    return next();
  } catch (e) {
    return res.status(500).json({ error: 'Auth failure' });
  }
}

export function requireRole(role: Role) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    if (req.user.role !== role) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}
