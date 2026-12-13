import { Router } from 'express';
import { z } from 'zod';

import { login } from '../services/auth.service.js';

export const authRouter = Router();

authRouter.post('/otp/send', (_request, response) => {
  response.status(501).json({
    error: {
      code: 'OTP_PROVIDER_NOT_CONFIGURED',
      message:
        'Configure an OTP provider before using this endpoint.',
    },
  });
});

authRouter.post('/otp/verify', (_request, response) => {
  response.status(501).json({
    error: {
      code: 'OTP_PROVIDER_NOT_CONFIGURED',
      message:
        'Configure an OTP provider before using this endpoint.',
    },
  });
});

authRouter.post('/login', async (request, response, next) => {
  const schema = z.object({
    mobileNumber: z.string().regex(/^([6-9]\d{9})$/),
    password: z.string().min(6),
    accountType: z.enum(['member', 'admin']),
  });
  const parsed = schema.safeParse(request.body);

  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'INVALID_REQUEST',
        message: 'Provide a valid mobile number, password and account type.',
        details: parsed.error.flatten(),
      },
    });
    return;
  }

  try {
    const result = await login(parsed.data);
    if (!result) {
      response.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'The mobile number or password is incorrect.',
        },
      });
      return;
    }

    response.json(result);
  } catch (error) {
    next(error);
  }
});
