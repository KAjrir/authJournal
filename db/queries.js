const pool = require('./pool')

const insertUserInfo = async (name, email, password) => {
    await pool.query("INSERT INTO users (name, email, password) VALUES ($1, $2, $3)", [name, email, password]);
}

const getUserByID = async (id) => {
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    return rows[0]
}

const getUserByEmail = async (email) => {
    const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    return rows[0]
}

const postMessage = async (userId, {title, text}) => {
    await pool.query(
        'INSERT INTO message (user_id, title, text) VALUES ($1, $2, $3)', [userId, title, text]
    )
}

const getPasscode = async () => {
    const {rows} = await pool.query(`Select * from passcode`)
    return rows[0].code
}

const changeMembershipStatus = async (id) => {
    await pool.query(`UPDATE users SET membership_status = 'VIP' WHERE id = $1`, [id])
}

const getAllMessages = async () => {
    const { rows } = await pool.query(
        `
        SELECT u.name, u.membership_status, m.title, m.created_at, m.text
        FROM users u
        JOIN message m ON u.id = m.user_id;
        `)
        return rows.map(row => {
            const date = new Date(row.created_at);
            const formatted = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            return {...row, created_at: formatted}
        })
}

const getMessagesById = async (id) => {
    const {rows} = await pool.query(`SELECT title, text FROM message WHERE user_id = $1`, [id])
    console.log(rows)
    return rows
}


module.exports = {
    insertUserInfo,
    getUserByID,
    getUserByEmail,
    postMessage,
    getPasscode,
    changeMembershipStatus,
    getMessagesById,
    getAllMessages
}