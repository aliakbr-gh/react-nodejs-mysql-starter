import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const WINDOW_SECONDS = 1;
const WINDOW_MS = WINDOW_SECONDS * 1000;
const MAX_REQUESTS = 50;

export const limiter = rateLimit({
    windowMs: WINDOW_MS,
    limit: MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,

    keyGenerator: (req) => {
        return ipKeyGenerator(req.ip ?? "unknown");
    },

    handler: (_req, res) => {
        return res.error(
            `Too many requests. Please try again in ${WINDOW_SECONDS} second${WINDOW_SECONDS === 1 ? "" : "s"}.`,
            429
        );
    },
});
