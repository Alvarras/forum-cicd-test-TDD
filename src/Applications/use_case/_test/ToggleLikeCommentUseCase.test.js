import { describe, it, expect, vi } from 'vitest';
import ThreadRepository from '../../../Domains/threads/ThreadRepository.js';
import CommentRepository from '../../../Domains/comments/CommentRepository.js';
import CommentLikeRepository from '../../../Domains/comments/CommentLikeRepository.js';
import ToggleLikeCommentUseCase from '../ToggleLikeCommentUseCase.js';

describe('ToggleLikeCommentUseCase', () => {
  it('should orchestrate the like comment action correctly when comment is not liked yet', async () => {
    // Arrange
    const threadId = 'thread-123';
    const commentId = 'comment-123';
    const userId = 'user-123';

    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();
    const mockCommentLikeRepository = new CommentLikeRepository();

    mockThreadRepository.verifyThreadAvailability = vi.fn()
      .mockImplementation(() => Promise.resolve());
    mockCommentRepository.verifyCommentAvailability = vi.fn()
      .mockImplementation(() => Promise.resolve());
    mockCommentLikeRepository.checkLikeStatus = vi.fn()
      .mockImplementation(() => Promise.resolve(false));
    mockCommentLikeRepository.likeComment = vi.fn()
      .mockImplementation(() => Promise.resolve());
    mockCommentLikeRepository.unlikeComment = vi.fn()
      .mockImplementation(() => Promise.resolve());

    const toggleLikeCommentUseCase = new ToggleLikeCommentUseCase({
      commentLikeRepository: mockCommentLikeRepository,
      commentRepository: mockCommentRepository,
      threadRepository: mockThreadRepository,
    });

    // Action
    await toggleLikeCommentUseCase.execute(threadId, commentId, userId);

    // Assert
    expect(mockThreadRepository.verifyThreadAvailability).toHaveBeenCalledWith(threadId);
    expect(mockCommentRepository.verifyCommentAvailability).toHaveBeenCalledWith(commentId);
    expect(mockCommentLikeRepository.checkLikeStatus).toHaveBeenCalledWith(commentId, userId);
    expect(mockCommentLikeRepository.likeComment).toHaveBeenCalledWith(commentId, userId);
    expect(mockCommentLikeRepository.unlikeComment).not.toHaveBeenCalled();
  });

  it('should orchestrate the unlike comment action correctly when comment is already liked', async () => {
    // Arrange
    const threadId = 'thread-123';
    const commentId = 'comment-123';
    const userId = 'user-123';

    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();
    const mockCommentLikeRepository = new CommentLikeRepository();

    mockThreadRepository.verifyThreadAvailability = vi.fn()
      .mockImplementation(() => Promise.resolve());
    mockCommentRepository.verifyCommentAvailability = vi.fn()
      .mockImplementation(() => Promise.resolve());
    mockCommentLikeRepository.checkLikeStatus = vi.fn()
      .mockImplementation(() => Promise.resolve(true));
    mockCommentLikeRepository.likeComment = vi.fn()
      .mockImplementation(() => Promise.resolve());
    mockCommentLikeRepository.unlikeComment = vi.fn()
      .mockImplementation(() => Promise.resolve());

    const toggleLikeCommentUseCase = new ToggleLikeCommentUseCase({
      commentLikeRepository: mockCommentLikeRepository,
      commentRepository: mockCommentRepository,
      threadRepository: mockThreadRepository,
    });

    // Action
    await toggleLikeCommentUseCase.execute(threadId, commentId, userId);

    // Assert
    expect(mockThreadRepository.verifyThreadAvailability).toHaveBeenCalledWith(threadId);
    expect(mockCommentRepository.verifyCommentAvailability).toHaveBeenCalledWith(commentId);
    expect(mockCommentLikeRepository.checkLikeStatus).toHaveBeenCalledWith(commentId, userId);
    expect(mockCommentLikeRepository.unlikeComment).toHaveBeenCalledWith(commentId, userId);
    expect(mockCommentLikeRepository.likeComment).not.toHaveBeenCalled();
  });
});
