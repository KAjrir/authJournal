const bcrypt = require('bcryptjs')
const db = require('./db/queries')
const db_admin = require('./db/adminqueries')
const { body, validationResult } = require('express-validator');

const validator = [
      body('firstName').trim()
      .isAlpha().withMessage(`First name can't have numbers`)
      .isLength({min: 3, max: 30}).withMessage('First name must be a value between 3 - 30 characters')
      .notEmpty().withMessage(`First name can't be a empty value`),

      body('lastName').trim()
      .isAlpha().withMessage(`Last name can't have numbers`)
      .isLength({min:3, max:30}).withMessage('Last name must be a value between 3 - 30 characters')
      .notEmpty().withMessage(`Last name can't be a empty value`),

      body('email').trim()
      .isEmail().withMessage("Choose a valid email"),

      body('password')
      .isStrongPassword({
         minLength: 8,
         minUppercase: 1,
         minNumbers: 1,
         minSymbols: 1
      }).withMessage("Choose a valid password")
      .notEmpty().withMessage(`Can't be a empty value`)
]

const renderHomePage = [
   async (req, res) => {
      let messages = await db.getAllMessages()
      if(!req.user || req.user.membership_status === 'basic') {
         messages = messages.map(message => {
            delete message.name
            delete message.created_at
            return message
         })
      }

      res.render("index", {user: req.user, messages: messages})
   }
]

const insertUsers = [
   validator,
   async (req, res, next) => {
   try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
         return res.status(400).render("sign-up-form", {
         title: "Create user",
         errors: errors.array(),
         });
      }

      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      const name = `${req.body.firstName} ${req.body.lastName}`
      await db.insertUserInfo(name, req.body.email, hashedPassword)
      res.redirect("/");
   } catch (error) {
      console.error(error);
      next(error);
      }
   }
]

const insertMessage = async (req, res, next) => {
   try{
      const {id} = req.user
      await db.postMessage(id, req.body)
      res.redirect("/");
   }catch (e){
      console.log(e)
      next(error)
   }
}

const setMembershipStatus = async (req, res) => {
   const { passcode: userInput } = req.body
   const passcode = await db.getPasscode()
   if (userInput === passcode) {
      await db.changeMembershipStatus(req.user.id)
   } else {
      return res.render('set-member-status', {user: req.user, error: "Wrong Secret Key"})
   }
   res.redirect('/')
}

const showMyMessages = async (req, res) => {
   const messages = await db.getMessagesById(req.user.id)
   res.render('my-messages', {messages: messages, user: req.user})
}

const adminPage = [
   async (req, res, next) => {
      if(req.user.admin !== true) {
         return res.redirect('/')
      } else {
         const users = await db_admin.getAllUsers()
         res.render('adminpage', {layout: false, user: req.user, currentUsers: users})
      }
   }
]

//Admin controller 

const deleteUser = async (req, res) => {
   await db_admin.deleteUser(req.body.delete.trim())
   res.redirect('/admin')
}

const changeUser = async (req, res) => {
   const {field, user, data} = req.body
   console.log(req.body)
   await db_admin.changeUserInfo(field, user, data)
   res.redirect('/admin')
}

module.exports = {
    insertUsers,
    insertMessage,
    setMembershipStatus,
    showMyMessages,
    renderHomePage,
    adminPage,
    deleteUser,
    changeUser
}