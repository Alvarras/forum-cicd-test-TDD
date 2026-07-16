import UsersTableTestHelper from '../../../../tests/UsersTableTestHelper.js';
import ThreadsTableTestHelper from '../../../../tests/ThreadsTableTestHelper.js';
import CommentsTableTestHelper from '../../../../tests/CommentsTableTestHelper.js';
import CommentLikesTableTestHelper from '../../../../tests/CommentLikesTableTestHelper.js';
import pool from '../../database/postgres/pool.js';
import CommentLikeRepositoryPostgres from '../CommentLikeRepositoryPostgres.js';

describe('CommentLikeRepositoryPostgres', () => {
  afterEach(async () => {
    await CommentLikesTableTestHelper.cleanTable();
    await CommentsTableTestHelper.cleanTable();
    await ThreadsTableTestHelper.cleanTable();
    await UsersTableTestHelper.cleanTable();
  });

  beforeEach(async () => {
    await CommentLikesTableTestHelper.cleanTable();
    await CommentsTableTestHelper.cleanTable();
    await ThreadsTableTestHelper.cleanTable();
    await UsersTableTestHelper.cleanTable();
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('likeComment function', () => {
    it('should persist comment like correctly', async () => {
      // Arrange
      await UsersTableTestHelper.addUser({ id: 'user-123' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', owner: 'user-123' });
      await CommentsTableTestHelper.addComment({ id: 'comment-123', threadId: 'thread-123', owner: 'user-123' });

      const fakeIdGenerator = () => '123';
      const commentLikeRepositoryPostgres = new CommentLikeRepositoryPostgres(pool, fakeIdGenerator);

      // Action
      await commentLikeRepositoryPostgres.likeComment('comment-123', 'user-123');

      // Assert
      const likes = await CommentLikesTableTestHelper.findLikes('comment-123', 'user-123');
      expect(likes).toHaveLength(1);
      expect(likes[0]).toStrictEqual({
        id: 'like-123',
        // eslint-disable-next-line camelcase
        comment_id: 'comment-123',
        owner: 'user-123',
      });
    });
  });

  describe('unlikeComment function', () => {
    it('should remove comment like correctly', async () => {
      // Arrange
      await UsersTableTestHelper.addUser({ id: 'user-123' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', owner: 'user-123' });
      await CommentsTableTestHelper.addComment({ id: 'comment-123', threadId: 'thread-123', owner: 'user-123' });
      await CommentLikesTableTestHelper.addLike({ id: 'like-123', commentId: 'comment-123', owner: 'user-123' });

      const commentLikeRepositoryPostgres = new CommentLikeRepositoryPostgres(pool, {});

      // Action
      await commentLikeRepositoryPostgres.unlikeComment('comment-123', 'user-123');

      // Assert
      const likes = await CommentLikesTableTestHelper.findLikes('comment-123', 'user-123');
      expect(likes).toHaveLength(0);
    });
  });

  describe('checkLikeStatus function', () => {
    it('should return false if comment is not liked by user', async () => {
      // Arrange
      const commentLikeRepositoryPostgres = new CommentLikeRepositoryPostgres(pool, {});

      // Action & Assert
      const status = await commentLikeRepositoryPostgres.checkLikeStatus('comment-123', 'user-123');
      expect(status).toBe(false);
    });

    it('should return true if comment is liked by user', async () => {
      // Arrange
      await UsersTableTestHelper.addUser({ id: 'user-123' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', owner: 'user-123' });
      await CommentsTableTestHelper.addComment({ id: 'comment-123', threadId: 'thread-123', owner: 'user-123' });
      await CommentLikesTableTestHelper.addLike({ id: 'like-123', commentId: 'comment-123', owner: 'user-123' });

      const commentLikeRepositoryPostgres = new CommentLikeRepositoryPostgres(pool, {});

      // Action & Assert
      const status = await commentLikeRepositoryPostgres.checkLikeStatus('comment-123', 'user-123');
      expect(status).toBe(true);
    });
  });

  describe('getLikesCountForComments function', () => {
    it('should return empty object if commentIds is empty', async () => {
      const commentLikeRepositoryPostgres = new CommentLikeRepositoryPostgres(pool, {});
      const counts = await commentLikeRepositoryPostgres.getLikesCountForComments([]);
      expect(counts).toStrictEqual({});
    });

    it('should return correctly mapped like counts for multiple comments', async () => {
      // Arrange
      await UsersTableTestHelper.addUser({ id: 'user-1', username: 'user1' });
      await UsersTableTestHelper.addUser({ id: 'user-2', username: 'user2' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', owner: 'user-1' });
      await CommentsTableTestHelper.addComment({ id: 'comment-1', threadId: 'thread-123', owner: 'user-1' });
      await CommentsTableTestHelper.addComment({ id: 'comment-2', threadId: 'thread-123', owner: 'user-1' });
      await CommentsTableTestHelper.addComment({ id: 'comment-3', threadId: 'thread-123', owner: 'user-1' });

      // comment-1 has 2 likes
      await CommentLikesTableTestHelper.addLike({ id: 'like-1', commentId: 'comment-1', owner: 'user-1' });
      await CommentLikesTableTestHelper.addLike({ id: 'like-2', commentId: 'comment-1', owner: 'user-2' });
      // comment-2 has 1 like
      await CommentLikesTableTestHelper.addLike({ id: 'like-3', commentId: 'comment-2', owner: 'user-1' });
      // comment-3 has 0 likes

      const commentLikeRepositoryPostgres = new CommentLikeRepositoryPostgres(pool, {});

      // Action
      const counts = await commentLikeRepositoryPostgres.getLikesCountForComments(['comment-1', 'comment-2', 'comment-3']);

      // Assert
      expect(counts).toStrictEqual({
        'comment-1': 2,
        'comment-2': 1,
        'comment-3': 0,
      });
    });
  });
});
