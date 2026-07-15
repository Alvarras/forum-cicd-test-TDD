import express from 'express';
import AuthenticationTokenManager from '../../../../Applications/security/AuthenticationTokenManager.js';

const createThreadsRouter = (handler, container) => {
  const router = express.Router();

  const authMiddleware = async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new Error('Missing authentication');
      }

      const token = authHeader.split(' ')[1];
      const tokenManager = container.getInstance(AuthenticationTokenManager.name);
      await tokenManager.verifyAccessToken(token);
      const payload = await tokenManager.decodePayload(token);
      req.auth = payload;
      next();
    } catch (error) {
      // In Express, we need to handle this to match the expected 401 response
      if (error.message === 'Missing authentication') {
        return res.status(401).json({
          status: 'fail',
          message: 'Missing authentication',
        });
      }
      next(error);
    }
  };

  router.post('/', authMiddleware, handler.postThreadHandler);
  router.get('/:threadId', handler.getThreadByIdHandler);

  router.post('/:threadId/comments', authMiddleware, handler.postCommentHandler);
  router.delete('/:threadId/comments/:commentId', authMiddleware, handler.deleteCommentHandler);

  router.post('/:threadId/comments/:commentId/replies', authMiddleware, handler.postReplyHandler);
  router.delete('/:threadId/comments/:commentId/replies/:replyId', authMiddleware, handler.deleteReplyHandler);

  router.put('/:threadId/comments/:commentId/likes', authMiddleware, handler.putCommentLikeHandler);

  return router;
};

export default createThreadsRouter;
