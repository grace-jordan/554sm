const md5 = require('md5');
let sessionUser = {};
let cookieKey = "sid";
// LOCAL_HTTP=true is only for testing on http://localhost, where Safari drops secure cookies
// how long someone stays logged in (7 days)
const SESSION_MS = 7 * 24 * 3600 * 1000;
const cookieOptions = process.env.LOCAL_HTTP === 'true'
    ? { maxAge: SESSION_MS, httpOnly: true, sameSite: "lax" }
    : { maxAge: SESSION_MS, httpOnly: true, secure: true, sameSite: "none" };
//const mongoose = require('mongoose');
const User = require('./userSchema');
const Profile = require('./profileSchema');
var passport = require('passport');
var GoogleStrategy = require('passport-google-oidc');
require('dotenv').config();

//let userObjs = {};


passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "https://finalgj27-525c0cb196ca.herokuapp.com/auth/google/callback" 
  },
  async (issuer, profile, done) => {

    const email = profile.emails?.[0]?.value;
    const googleId = profile.id;

    // try to find an existing goog user
    let user = await User.findOne({ googleId });

    if (user) {
        // goog user already exists
        return done(null, user); 
    }

      // try to find a user by email existing account
    user = await Profile.findOne({ email });

    if (user) {
        // link goog account to existing local account
        user.googleId = googleId;
        await user.save();
        return done(null, user);
    }

    // or no user exists so create a brand new goog user acc
    const newUser = await User.create({
        username: profile.displayName,
        googleId,
        created: new Date(),
    });

    await Profile.create({
        username: profile.displayName,
        email,
        headline: "Logged in with Google!",
        avatar: profile.photos?.[0]?.value || "",
        zipcode: "",
        phone: "",
        dob: "",
        following: []
    });

    return done(null, newUser);
  }
));
passport.serializeUser(function (user, done) {
  done(null, user._id);
});

passport.deserializeUser(async function (id, done) {
  const user = await User.findById(id);
  done(null, user);
});

function isLoggedIn(req, res, next) {
    // likely didn't install cookie parser
    if (!req.cookies) {
       return res.sendStatus(401);
    }

    let sid = req.cookies[cookieKey];

    // no sid for cookie key
    if (!sid || !sessionUser[sid]) {
        return res.sendStatus(401);
    }

    req.username = sessionUser[sid];
    return next();

}

async function login(req, res) {
    let username = req.body.username;
    let password = req.body.password;

    // supply username and password
    if (!username || !password) {
        return res.sendStatus(400);
    }
    // change here to fit the reqs
    //let user = userObjs[username];
    const user = await User.findOne({ username }).exec()

    if (!user) {
        return res.sendStatus(401)
    }
	
	
    // Create hash using md5, user salt and request password, check if hash matches user hash
    let hash = md5(user.salt + password);

    // test debug
    // console.log("Login attempt:", { username, password });
    // console.log("User from DB:", user);
    // console.log("Computed hash:", md5(user.salt + password), "Expected hash:", user.hash);
    if (hash === user.hash) {
        // TODO: create session id, use sessionUser to map sid to user username 
        let sid = md5(process.env.SESSION_SECRET + Date.now() + username + Math.random()); // CHANGE THIS!
        sessionUser[sid] = username; 

	// Adding cookie for session id
        res.cookie(cookieKey, sid, cookieOptions);
        //let msg = {username: username, result: 'success'};
        res.send({ username, result: 'success'});
    }
    else {
        res.sendStatus(401);
    }
}

async function register(req, res) {
    let username = req.body.username;
    let password = req.body.password;
    let email = req.body.email;
    let zipcode = req.body.zipcode;
    let phone = req.body.phone;
    let dob = req.body.dob;

    // supply username and password
    if (!username || !password) {
        return res.sendStatus(400);
    }

    // like log in
    const existing = await User.findOne({ username }).exec()
    if (existing) 
        return res.status(409).send({ message: 'username already exists' })


    let salt = username + Date.now();
    let hash = md5(salt + password); 

    //userObjs[username] =  { username: username, salt: salt, hash: hash }; // TODO: Change this to store object with username, salt, hash
    // changes made here to fit reqs
    // for users sec
    // for the db
    const user = new User({
        username,
        password,
        salt,
        hash,
        created: new Date()
    })
    await user.save()

    // for users profile, save to mongo
    const profile = new Profile({
        username,
        headline: 'New user here!',
        display: '',
        email,
        zipcode,
        phone,
        dob,
        avatar: '',
        following: []
    })
    await profile.save()

    let sid = md5(process.env.SESSION_SECRET + Date.now() + username + Math.random()); // CHANGE THIS!
    sessionUser[sid] = username; 
    res.cookie(cookieKey, sid, cookieOptions);

    res.send({username, result: 'success'});

}


function logout(req, res) {
    let sid = req.cookies ? req.cookies[cookieKey] : null;

    if (sid && sessionUser[sid]) {
        delete sessionUser[sid];      // remove 
        res.clearCookie(cookieKey)
    }

    res.send({ result: 'logout success' });
}

async function putPassword(req, res) {

    const newPass = req.body.password;
    const username = req.username;
        
    if (!newPass) {
        return res.status(400).send({ message: "password required" });
    }

    const salt = username + Date.now();
    const hash = md5(salt + newPass);

    const user = await User.findOneAndUpdate(
        { username },
        { password: newPass},
        { salt, hash },
        { new: true }
    );

    if (!user) {
        return res.status(404).send({ message: "user does not exist" });
    }

    return res.send({ username, result: "success" });
}

module.exports = (app) => { 
    app.get('/auth/google',
        passport.authenticate('google', { scope: ['profile', 'email'] }));
    app.get('/auth/google/callback',
        passport.authenticate('google', { 
            failureRedirect: '/' }),
        function(req, res) {
            const sid = md5(
                process.env.SESSION_SECRET +
                Date.now() +
                req.user.username +
                Math.random()
            );
            sessionUser[sid] = req.user.username;

            res.cookie("sid", sid, cookieOptions);
            res.redirect("/#/main");

            //successRedirect: "http://localhost:5173/main",
            // Successful authentication, redirect home.

        });

        app.post('/login', login);
    app.post('/register', register);
    app.put('/logout', logout);
    
    app.use(isLoggedIn);
    app.get('/auth/me', isLoggedIn, async (req, res) => {
        const username = req.username;

        const user = await User.findOne({ username });
        if (!user) return res.status(404).send({ error: "User not found" });

        res.send({
            username,
            result: "success"
        });
    });
    app.get("/username", (req, res) => {
        res.send({ username: req.username });
    });


    app.put('/password', putPassword);
    
};
