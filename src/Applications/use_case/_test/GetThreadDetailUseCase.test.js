/* eslint-disable camelcase */
import { describe, it, expect, vi } from 'vitest';
import ThreadRepository from '../../../Domains/threads/ThreadRepository.js';
import CommentRepository from '../../../Domains/comments/CommentRepository.js';
import ReplyRepository from '../../../Domains/replies/ReplyRepository.js';
import CommentLikeRepository from '../../../Domains/comments/CommentLikeRepository.js';
import GetThreadDetailUseCase from '../GetThreadDetailUseCase.js';

describe('GetThreadDetailUseCase', () => {
  it('should orchestrating the get thread detail action correctly', async () => {
    // Arrange
    const threadId = 'thread-123';
    const mockThread = {
      id: 'thread-123',
      title: 'abc',
      body: 'def',
      date: '2021',
      username: 'dicoding',
    };

    const mockComments = [
      {
        id: 'comment-1',
        username: 'johndoe',
        date: '2021',
        content: 'comment A',
        is_delete: false,
      },
      {
        id: 'comment-2',
        username: 'dicoding',
        date: '2021',
        content: 'comment B',
        is_delete: true,
      },
    ];

    const mockReplies = [
      {
        id: 'reply-1',
        comment_id: 'comment-1',
        content: 'reply A',
        date: '2021',
        username: 'dicoding',
        is_delete: false,
      },
      {
        id: 'reply-2',
        comment_id: 'comment-1',
        content: 'reply B',
        date: '2021',
        username: 'johndoe',
        is_delete: true,
      },
    ];

    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();
    const mockReplyRepository = new ReplyRepository();
    const mockCommentLikeRepository = new CommentLikeRepository();

    mockThreadRepository.getThreadById = vi.fn()
      .mockImplementation(() => Promise.resolve(mockThread));
    mockCommentRepository.getCommentsByThreadId = vi.fn()
      .mockImplementation(() => Promise.resolve(mockComments));
    mockReplyRepository.getRepliesByThreadId = vi.fn()
      .mockImplementation(() => Promise.resolve(mockReplies));
    mockCommentLikeRepository.getLikesCountForComments = vi.fn()
      .mockImplementation(() => Promise.resolve({
        'comment-1': 2,
        'comment-2': 0,
      }));

    const getThreadDetailUseCase = new GetThreadDetailUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
      replyRepository: mockReplyRepository,
      commentLikeRepository: mockCommentLikeRepository,
    });

    // Action
    const threadDetail = await getThreadDetailUseCase.execute(threadId);

    // Assert
    expect(threadDetail).toStrictEqual({
      id: 'thread-123',
      title: 'abc',
      body: 'def',
      date: '2021',
      username: 'dicoding',
      comments: [
        {
          id: 'comment-1',
          username: 'johndoe',
          date: '2021',
          content: 'comment A',
          likeCount: 2,
          replies: [
            {
              id: 'reply-1',
              content: 'reply A',
              date: '2021',
              username: 'dicoding',
            },
            {
              id: 'reply-2',
              content: '**balasan telah dihapus**',
              date: '2021',
              username: 'johndoe',
            },
          ],
        },
        {
          id: 'comment-2',
          username: 'dicoding',
          date: '2021',
          content: '**komentar telah dihapus**',
          likeCount: 0,
          replies: [],
        },
      ],
    });
    expect(mockThreadRepository.getThreadById).toHaveBeenCalledWith(threadId);
    expect(mockCommentRepository.getCommentsByThreadId).toHaveBeenCalledWith(threadId);
    expect(mockReplyRepository.getRepliesByThreadId).toHaveBeenCalledWith(threadId);
    expect(mockCommentLikeRepository.getLikesCountForComments).toHaveBeenCalledWith(['comment-1', 'comment-2']);
  });
});
