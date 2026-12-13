import { Router } from 'express';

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

authRouter.post('/login', (_request, response) => {
  response.status(501).json({
    error: {
      code: 'AUTH_NOT_IMPLEMENTED',
      message: 'Password and session authentication is not configured.',
    },
  });
});
