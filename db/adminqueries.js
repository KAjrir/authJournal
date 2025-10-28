const pool = require('./pool')

const deleteUser = async (email) => {
    await pool.query(`DELETE from users WHERE email = $1`, [email])
}

const getAllUsers = async () => {
    const {rows} = await pool.query("SELECT id, name FROM users")
    return rows
}

const changeUserInfo = async (field, person, data) => {
    await pool.query(`
    UPDATE users
    SET ${field} = $2
    WHERE id = $1
    `, [person, data])
}

module.exports ={
    deleteUser,
    getAllUsers,
    changeUserInfo
}