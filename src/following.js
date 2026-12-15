const Userd = require('./userSchema');
const profiled = require('./profileSchema');

// just an example for stub maybe
followers = [
    { id: 1, author: 'ant', header: 'head 1!' },
    { id: 2, author: 'bat', header: 'head 2' },
    { id: 3, author: 'cat', header: 'head 3' }
]

async function getfollo(req,res) {
    const username = req.username;
    // like sql
    // where user = wtv
    // and include the following list and username
    const user = await profiled.findOne(
        { username: username },
        { following: 1, _id: 0, username: 1 }
    );

    if (!user) {
        return res.status(409).send({ message: "user doesn't exist"});
    } 

    return res.send({ username: username, following: user.following });

} 

async function putfollo(req,res) {
    const newFollo = req.params.user;
    const loggedInUser = req.username;

    if (newFollo === loggedInUser) {
        return res.status(400).send({ message: "user cannot follow themselves"});
    } 
    if (!newFollo) {
        return res.status(400).send({ message: "user to follow is required"});
    }

    const user = await profiled.findOne({ username: loggedInUser });

    if (!user) {
        return res.status(409).send({ message: "user doesn't exist"});
    } 

    const friendProfile = await profiled.findOne({ username: newFollo });
    if (!friendProfile) {
        return res.status(404).send({ message: "User to follow does not exist" });
    }

    if (!user.following.includes(newFollo)) {
        user.following.push(newFollo);
        // add to db
        await user.save();
    }

    return res.send({username: loggedInUser, following: user.following})
}

async function delfollo(req,res) {
    const deleteFoll = req.params.user;
    const loggedInUser = req.username;

    if (deleteFoll === loggedInUser) {
        return res.status(400).send({ message: "user cannot unfollow themselves"});
    } 
    if (!deleteFoll) {
        return res.status(400).send({ message: "user to unfollow is required"});
    }

    const user = await profiled.findOne({ username: loggedInUser });

    if (!user) {
        return res.status(409).send({ message: "user doesn't exist"});
    }
    user.following = user.following.filter( (item) => item !== deleteFoll );
    await user.save();

    return res.send({username: loggedInUser, following: user.following})
}

module.exports = (app) => {
    app.put('/following/:user', putfollo);
    app.get('/following{/:user}', getfollo);
    app.delete('/following/:user', delfollo);
    //app.use(isLoggedIn);
}