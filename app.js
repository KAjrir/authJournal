/////// app.js

const path = require("node:path");
const express = require("express");
const session = require("express-session");
const passport = require("passport");
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs')
const db = require('./db/queries')
const expressLayouts = require('express-ejs-layouts');
const adminRouter = require('./adminRouter')

const {
  insertUsers,
  insertMessage,
  setMembershipStatus,
  showMyMessages,
  renderHomePage,
  adminPage
} = require("./controller")



const app = express();
app.set("view engine", "ejs");
app.use(expressLayouts);

app.use(express.static('public'))

app.use(session({ secret: "reallysecretKey", resave: false, saveUninitialized: false }));
app.use(passport.session());
app.use(express.urlencoded({ extended: false }));

app.use('/admin', adminRouter)

passport.use(
    new LocalStrategy({
        usernameField: 'email',
        passwordField: 'password',
      },
      async (email, password, done) => {
        try {
            const user = await db.getUserByEmail(email)

            if (!user) {
                return done(null, false, { message: "Incorrect email" });
            }
            const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return done(null, false, { message: "Incorrect password" })
        }

      return done(null, user);
    } catch(err) {
      return done(err);
    }
  })
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await db.getUserByID(id)

    done(null, user);
  } catch(err) {
    done(err);
  }
});

app.get("/", renderHomePage);
app.get("/sign-up", signInOut, (req, res) => res.render("sign-up-form", {user: req.user}))
app.post("/sign-up", insertUsers);
app.get('/log-in', signInOut, (req, res) => res.render('login', {user: req.user}))
app.post("/log-in",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/log-in"
  })
);
app.get('/new-message', ensureAuthenticated, (req, res) => res.render('new-message-form', {user: req.user}))
app.post('/new-message', ensureAuthenticated, insertMessage)

app.get('/membership', ensureAuthenticated, (req, res) => res.render('set-member-status', {user: req.user}))
app.post('/membership', ensureAuthenticated, setMembershipStatus)

app.get('/my-messages', ensureAuthenticated, showMyMessages)

app.get("/log-out", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
});

app.listen(3000, () => console.log("app listening on port 3000!"));

function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/log-in');
}

function signInOut(req, res, next) {
  if(!req.user) return next()
    res.redirect('/')
}
