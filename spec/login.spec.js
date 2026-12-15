const request = require("supertest");
let PLS = require("../index.js");
let app;
let agent;


const User = require("../src/userSchema");
const Profile = require("../src/profileSchema.js");
//const Article = require("../src/articleSchema.js");

const ID = Date.now() + Math.floor(Math.random() * 100000000); 
const testUser = "testUseras" + ID;
const testPassword = "123";

/*
 * Test suite for articles
Register a new user named "testUser"<ID> with password "123", ID should be a randomly generated unique id
Log in as "testUser"<ID>, ID should be the unique registered id
Log out "testUser"<ID>, ID should be the unique registered id
 */

//const url = path => `http://localhost:3000${path}`;
//let cookie;

describe('Validate Registration and Login functionality', () => {
    
    beforeAll(async () => {
        app = await PLS;
        agent = request.agent(app);
        // clean up previous test data
        await User.deleteMany({ username: testUser });
        await Profile.deleteMany({ username: testUser });
        //await Article.deleteMany({ author: testUser });
    });

    it('register new user', async () => {
        //await new Promise(resolve => setTimeout(resolve, 40));
        const res = await agent
            .post('/register')
            .send({ 
                username: testUser, 
                password: testPassword, 
                email: "test@test.com",
                zipcode: "11111",
                phone: "123-456-7890"});

        expect(res.status).toBe(200);
        expect(res.body.username).toBe(testUser);
        expect(res.body.result).toBe('success');
        // debug
        //console.log("Registered user:", await User.findOne({ username: testUser }));
    });

    it('login user', async () => {
        // debug
        //const userInDB = await User.findOne({ username: testUser });
        //console.log("User in DB:", userInDB);
        await new Promise(resolve => setTimeout(resolve, 400));
        const res = await agent
            .post('/login')
            .send({ username: testUser, password: testPassword });

        //console.log("login status", res.status, res.body);
        expect(res.status).toBe(200);
        expect(res.body.username).toBe(testUser);
        expect(res.body.result).toBe('success');
    });


    it('Log out "testUser"<ID>' , async () => {
        await new Promise(resolve => setTimeout(resolve, 900));
        const res = await agent.put('/logout'); 
        //console.log("logout status", res.status, res.body);
        expect(res.status).toBe(200);
        expect(res.body.result).toBe('logout success');
    });

});