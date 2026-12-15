const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const auth = require('./src/auth');
const articles = require('./src/articles')
const profile = require('./src/profile')
const following = require('./src/following')
//const upCloud = require('./src/uploadCloudinary')
const passport = require('passport');
require('dotenv').config({ path: __dirname + '/.env' });
// debug, this part sucked so so bad :/
// console.log('CLOUDINARY_URL:', process.env.CLOUDINARY_URL);


const app = express();


app.use(cors({origin: 'https://teeny-destructiondsd.surge.sh', credentials: true}));
// serve the built React site from public/ so the site and API share one domain.
// this has to come before auth(app), which blocks anyone who isn't logged in.
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json());
app.use(cookieParser());
app.set('trust proxy', 1);
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: true,
        sameSite: "none"
    }
}));

app.use(passport.initialize());
app.use(passport.session());

async function initApp() {
    await mongoose.connect(process.env.MONGO_URL);
    //upCloud.setup(app)
    auth(app);
    articles(app);
    profile(app);
    following(app);

    return app;
}

module.exports = initApp;

// Get the port from the environment, i.e., Heroku sets it
if (require.main === module) {
    const port = process.env.PORT;
    initApp().then((app) => {
        //const port = process.env.PORT || 3000;
        app.listen(port, () => console.log(`Server running on ${port}`));
    });
}
