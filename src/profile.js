const profiled = require('./profileSchema');
const uploadImage = require('./uploadCloudinary')


async function getheadline(req,res) {

    const username = req.params.user || req.username;

    if (!username) {
            return res.status(400).send({ message: "Username is required" });
    }

    const profile = await profiled.findOne({ username });

    if (!profile) {
        return res.status(409).send({ message: "user doesn't exist"});
    } 

    return res.send({ username: profile.username, headline: profile.headline });
} 

async function putheadline(req, res) {
    const username = req.username;
    const newHeadline = req.body.headline;
    
    const profile = await profiled.findOneAndUpdate(
        { username },
        { headline: newHeadline },
        { new: true }   // return updated document
    );

    if (!profile) {
        return res.status(409).send({ message: "user does not exist"});
    } 
    
    return res.send({ username, headline: newHeadline });
}


// done i think
async function getdisplay(req,res) {
    const username = req.params.user || req.username;

    const profile = await profiled.findOne({ username });
    if (!profile) {
        return res.status(409).send({ message: "user doesn't exist"});
    }

    return res.send({ username, display: profile.display });
} 

async function putdisplay(req,res) {
    const username = req.username;
    const newdisplay = req.body.display;
    
    const profile = await profiled.findOneAndUpdate(
        { username },
        { display: newdisplay },
        { new: true }   // return updated document
    );

    if (!profile) {
        return res.status(409).send({ message: "user does not exist"});
    } 
    
    return res.send({ username, display: newdisplay });
} 

async function putemail(req,res) {
    const email = req.body.email;

    const username = req.username;
    const profile = await profiled.findOneAndUpdate(
        { username },
        { email: email },
        { new: true }   // return updated document
    );

    if (!profile) {
        return res.status(409).send({ message: "user does not exist"});
    } 
    
    return res.send({ username, email: email });
} 

// done i think
async function getemail(req,res) {
    const username = req.params.user || req.username;

    /**/const profile = await profiled.findOne({ username });
    if (profile == null) {
        return res.status(409).send({ message: "user doesn't exist"});
    }

    return res.send({ username, email: profile.email })

} 

// done i think
async function getdob(req,res) {
    const username = req.params.user || req.username;

    const profile = await profiled.findOne({ username });
    if (!profile) {
        return res.status(409).send({ message: "user doesn't exist"});
    } 
    if (!profile.dob) {
        return res.send({ username, dob: null });
    }
    // gotta turn it into miliseconds
    const dobText = profile.dob;
    const [year, month, day] = dobText.split("-");

    const dobMillis = Date.UTC(Number(year), Number(month) - 1, Number(day));
    return res.send({ username, dob: dobMillis });
} 

// done
async function getzip(req,res) {
    const username = req.params.user || req.username;

    const profile = await profiled.findOne({ username });
    if (!profile) {
        return res.status(409).send({ message: "user doesn't exist"});
    } 

    return res.send({ username, zipcode: profile.zipcode });
} 

async function putzip(req,res) {
    const newZip = req.body.zipcode;
    const username = req.username;
    const profile = await profiled.findOneAndUpdate(
        { username },
        { zipcode: newZip },
        { new: true }   // return updated document
    );

    if (!profile) {
        return res.status(409).send({ message: "user does not exist"});
    } 
    
    return res.send({ username, zipcode: newZip });

} 

// done 
async function getphone(req,res) {
    const username = req.params.user || req.username;
    //const header = req.params.headline;
    const profile = await profiled.findOne({ username });
    if (!profile) {
        return res.status(409).send({ message: "user doesn't exist"});
    } 

    return res.send({ username, phone: profile.phone });
} 

async function putphone(req,res) {
    const newPhone = req.body.phone ;
    const username = req.username;
    const profile = await profiled.findOneAndUpdate(
        { username },
        { phone: newPhone },
        { new: true }   // return updated document
    );

    if (!profile) {
        return res.status(409).send({ message: "user does not exist"});
    } 
    
    return res.send({ username, phone: newPhone });
    
} 

// done
async function getava(req,res) {
    const username = req.params.user || req.username;

    const profile = await profiled.findOne({ username });
    if (!profile) {
        return res.status(409).send({ message: "user doesn't exist"});
    } 

    return res.send({ username, avatar: profile.avatar });
} 

async function putava(req,res) {
    const username = req.username;
    const newAvatar = req.fileurl;  
    // all the console logs are debugs, connecting the phtot aspect SUCKS
    //console.log("FILE URL:", req.fileurl);
    //console.log("FILE ID:", req.fileid);
    //console.log("FILE:", req.file)
    if (!newAvatar) {
        return res.status(400).send({ message: "No image uploaded" });
    }
    //console.log("FILE URL:", req.fileurl);
    //console.log("FILE ID:", req.fileid);
    //console.log("FILE:", req.file)
    const profile = await profiled.findOneAndUpdate(
        { username },
        { avatar: newAvatar },
        { new: true }
    );
    //console.log("FILE URL:", req.fileurl);
    //console.log("FILE ID:", req.fileid);
    //console.log("FILE:", req.file)

    if (!profile) {
        return res.status(404).send({ message: "user does not exist" });
    }
    
    //console.log("FILE URL:", req.fileurl);
    //console.log("FILE ID:", req.fileid);
    //console.log("FILE:", req.file)
    return res.send({ username, avatar: profile.avatar });
} 

module.exports = (app) => {
    app.get('/headline{/:user}', getheadline);
    app.put('/headline', putheadline);

    app.put('/display', putdisplay);
    app.get('/display{/:user}', getdisplay);

    app.put('/email', putemail);
    app.get('/email{/:user}', getemail);

    app.get('/dob{/:user}', getdob);

    app.put('/zipcode', putzip);
    app.get('/zipcode{/:user}', getzip);

    app.put('/phone', putphone);
    app.get('/phone{/:user}', getphone);

    // have to change the put up
    app.put('/avatar', uploadImage("image"), putava);
    app.get('/avatar{/:user}', getava);
    //app.use(isLoggedIn);
}