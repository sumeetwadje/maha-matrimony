import { Router } from 'express';

import { authRouter } from './auth.routes.js';
import { adminRouter } from './admin.routes.js';
import { healthRouter } from './health.routes.js';
import { messagingRouter } from './messaging.routes.js';
import { memberActionsRouter } from './member-actions.routes.js';
import { onboardingRouter } from './onboarding.routes.js';
import { profileRouter } from './profile.routes.js';
import { registrationRouter } from './registration.routes.js';
import { searchRouter } from './search.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/registrations', registrationRouter);
apiRouter.use('/onboarding', onboardingRouter);
apiRouter.use('/profiles', profileRouter);
apiRouter.use('/search', searchRouter);
apiRouter.use('/member-actions', memberActionsRouter);
apiRouter.use('/messaging', messagingRouter);
