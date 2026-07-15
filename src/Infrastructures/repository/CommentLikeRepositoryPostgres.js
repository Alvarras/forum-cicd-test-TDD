import CommentLikeRepository from '../../Domains/comments/CommentLikeRepository.js';

class CommentLikeRepositoryPostgres extends CommentLikeRepository {
  constructor(pool, idGenerator) {
    super();
    this._pool = pool;
    this._idGenerator = idGenerator;
  }

  async likeComment(commentId, userId) {
    const id = `like-${this._idGenerator()}`;
    const query = {
      text: 'INSERT INTO comment_likes(id, comment_id, owner) VALUES($1, $2, $3)',
      values: [id, commentId, userId],
    };

    await this._pool.query(query);
  }

  async unlikeComment(commentId, userId) {
    const query = {
      text: 'DELETE FROM comment_likes WHERE comment_id = $1 AND owner = $2',
      values: [commentId, userId],
    };

    await this._pool.query(query);
  }

  async checkLikeStatus(commentId, userId) {
    const query = {
      text: 'SELECT 1 FROM comment_likes WHERE comment_id = $1 AND owner = $2',
      values: [commentId, userId],
    };

    const result = await this._pool.query(query);
    return result.rowCount > 0;
  }

  async getLikesCountForComments(commentIds) {
    if (commentIds.length === 0) {
      return {};
    }

    const query = {
      text: 'SELECT comment_id, COUNT(*)::INTEGER AS like_count FROM comment_likes WHERE comment_id = ANY($1) GROUP BY comment_id',
      values: [commentIds],
    };

    const result = await this._pool.query(query);

    const likesMap = {};
    commentIds.forEach((id) => {
      likesMap[id] = 0;
    });

    result.rows.forEach((row) => {
      likesMap[row.comment_id] = row.like_count;
    });

    return likesMap;
  }
}

export default CommentLikeRepositoryPostgres;
