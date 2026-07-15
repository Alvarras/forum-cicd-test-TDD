/* istanbul ignore file */
import pool from '../src/Infrastructures/database/postgres/pool.js';

const RepliesTableTestHelper = {
  async addReply({
    id = 'reply-123', commentId = 'comment-123', content = 'abc', owner = 'user-123', date = '2021', isDelete = false,
  }) {
    const query = {
      text: 'INSERT INTO replies(id, comment_id, content, owner, is_delete, date) VALUES($1, $2, $3, $4, $5, $6)',
      values: [id, commentId, content, owner, isDelete, date],
    };

    await pool.query(query);
  },

  async findReplyById(id) {
    const query = {
      text: 'SELECT * FROM replies WHERE id = $1',
      values: [id],
    };

    const result = await pool.query(query);
    return result.rows;
  },

  async cleanTable() {
    await pool.query('DELETE FROM replies WHERE 1=1');
  },
};

export default RepliesTableTestHelper;
