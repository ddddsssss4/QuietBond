import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import elevenLabsRouter from "./elevenlabs";
import matchesRouter from "./matches";
import conversationsRouter from "./conversations";
import chatsRouter from "./chats";
import profileRouter from "./profile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(elevenLabsRouter);
router.use(matchesRouter);
router.use(conversationsRouter);
router.use(chatsRouter);
router.use(profileRouter);

export default router;
