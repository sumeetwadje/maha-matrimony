import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

interface AuthPayload {
  sub?: string;
  role?: 'member' | 'admin';
  tokenVersion?: number;
}

export async function requireAuth(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    response.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
    });
    return;
  }

  try {
    const payload = jwt.verify(
      authorization.slice('Bearer '.length),
      env.JWT_SECRET,
    ) as AuthPayload;
    if (!payload.sub || !payload.role) {
      throw new Error('Invalid token payload');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { tokenVersion: true, role: true },
    });
    if (!user || payload.tokenVersion !== user.tokenVersion) {
      response.status(401).json({
        error: { code: 'TOKEN_REVOKED', message: 'Session is no longer valid.' },
      });
      return;
    }

    request.auth = {
      userId: payload.sub,
      role: payload.role,
    };
    next();
  } catch {
    response.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Invalid or expired token.' },
    });
  }
}

export function requireAdmin(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  if (request.auth?.role !== 'admin') {
    response.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Administrator access required.' },
    });
    return;
  }
  next();
}
