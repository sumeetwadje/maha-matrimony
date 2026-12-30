import { Router } from 'express';

import { authRouter } from './auth.routes.js';
import { healthRouter } from './health.routes.js';
import { onboardingRouter } from './onboarding.routes.js';
import { profileRouter } from './profile.routes.js';
import { registrationRouter } from './registration.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/registrations', registrationRouter);
apiRouter.use('/onboarding', onboardingRouter);
apiRouter.use('/profiles', profileRouter);
