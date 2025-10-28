const {Router} = require('express')
const {
    adminPage,
    deleteUser,
    changeUser
} = require('./controller')


const adminRouter = Router()

adminRouter.get('/', adminPage)
adminRouter.post('/delete-user', deleteUser)
adminRouter.post('/change-user', changeUser)


module.exports = adminRouter