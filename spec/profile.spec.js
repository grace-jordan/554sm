const Profile = require("../src/profileSchema.js");
const User = require("../src/userSchema.js");
const request = require("supertest");
let PLS = require("../index.js");
let app;
let agent;


const testUser = "testUseras" + Date.now() + Math.floor(Math.random() * 100000000); 
//const testUser = "testUser" + ID;
const testPassword = "123";


//const url = path => `http://localhost:3000${path}`;
//let cookie;

describe('Validate Profile Update functionality', () => {
     beforeAll(async () => {
        app = await PLS;
        agent = request.agent(app);
        // detele old tests
        await User.deleteMany({ username: testUser });
        await Profile.deleteMany({ username: testUser });

        // register and login first, so tests work
        const regis = await agent
            .post('/register')
            .send({ username: testUser, password: testPassword });
        
        const logRes = await agent
            .post('/login')
            .send({ username: testUser, password: testPassword });
        
        // troubleshooting
        //console.log('login status', logRes.status, logRes.body);

        //const Profile = require('../src/profileSchema');
        await Profile.updateOne(
            { username: testUser },
            { $set: { headline: "test headline" }},
            { upsert: true }
        );
            // so i won't get dupe problems, eye roll emoji LOL
        // "create" an article, maybe? might comment out lol
        //await agent.post('/article').send({ text: 'Initial test article' });
    });

    beforeEach(async () => {
        await Profile.updateOne(
            { username: testUser },
            { $set: { headline: "test headline" } }
        );
    });


    it('validate get headline' , async () => {
        //await new Promise(resolve => setTimeout(resolve, 100));
        const getRes = await agent
            .get(`/headline/${testUser}`);

        expect(getRes.status).toBe(200);
        expect(getRes.body.headline).toBe("test headline");
    });

    it('validate put headline' , async () => {
        //await new Promise(resolve => setTimeout(resolve, 100));
        const putRes = await agent
            .put("/headline")
            .send({ headline: "A newer headline" });

        expect(putRes.status).toBe(200);
        expect(putRes.body.headline).toBe("A newer headline");
        expect(putRes.body.username).toBe(testUser);

    });

});
 