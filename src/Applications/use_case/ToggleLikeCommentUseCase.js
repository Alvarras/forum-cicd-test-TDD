class ToggleLikeCommentUseCase {
  constructor({ commentLikeRepository, commentRepository, threadRepository }) {
    this._commentLikeRepository = commentLikeRepository;
    this._commentRepository = commentRepository;
    this._threadRepository = threadRepository;
  }

  async execute(threadId, commentId, userId) {
    await this._threadRepository.verifyThreadAvailability(threadId);
    await this._commentRepository.verifyCommentAvailability(commentId);

    const hasLiked = await this._commentLikeRepository.checkLikeStatus(commentId, userId);

    if (hasLiked) {
      await this._commentLikeRepository.unlikeComment(commentId, userId);
    } else {
      await this._commentLikeRepository.likeComment(commentId, userId);
    }
  }
}

export default ToggleLikeCommentUseCase;
