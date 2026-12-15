const request = require("supertest");
let PLS = require("../index.js");
let app;
let agent;

const User = require("../src/userSchema.js"); 
const Profile = require("../src/profileSchema.js")
const Article = require("../src/articleSchema.js")
/*
 * Test suite for articles
 */
const testUser = "testUseras" + Date.now() + Math.floor(Math.random() * 100000000); 
const testPassword = "123";


//const url = path => `http://localhost:3000${path}`;
//let cookie;


describe('Validate Article functionality', () => {
    
    beforeAll(async () => {

        app = await PLS;
        agent = request.agent(app);
        // detele old tests
        await User.deleteMany({ username: testUser });
        await Profile.deleteMany({ username: testUser });
        await Article.deleteMany({ author: testUser });

        // register and login first, so tests work
        await agent
            .post('/register')
            .send({ username: testUser, password: testPassword });
        
        await agent
            .post('/login')
            .send({ username: testUser, password: testPassword });

        //const Profile = require('../src/profileSchema');

        // "create" an article, maybe? might comment out lol
        //await agent.post('/article').send({ text: 'Initial test article' });
    });

    beforeEach(async () => {
        // Ensure at least one article always exists for the GET-all test
        await Article.deleteMany({ author: testUser });

        await agent.post('/article').send({ text: 'Setup article for feed test' });
    });

    it('should add new article /post', async () => {
    // add a new article
    // verify you get the articles back with new article
    // verify the id, author, content of the new article
        //await new Promise(resolve => setTimeout(resolve, 100));
        const res = await agent
            .post('/article')
            .send({ text: 'A new post' });

        expect(res.status).toBe(200);

        const articles = res.body.articles;
        const newArticle = articles[articles.length - 1];
        
        expect(newArticle.author).toBe(testUser);
        expect(newArticle.text).toBe('A new post');
        expect(newArticle.pid).toBeDefined();
    });

    it('should return an article with a specified id /get:id?', async () => {
        //call GET /articles/id with the chosen id
        // validate that the correct article is returned
        // test article expected id, author, post
        //await new Promise(resolve => setTimeout(resolve, 100));
        const createRes = await agent
            .post('/article')
            .send({ text: 'Article for ID test' });

        const lastart = createRes.body.articles.at(- 1);

        const getRes = await agent
            .get(`/articles/${lastart.pid}`);

        expect(getRes.status).toBe(200);
        const fetchedArticle = getRes.body.articles[0];
        
        expect(fetchedArticle.pid).toBe(lastart.pid);
        expect(fetchedArticle.author).toBe(testUser);
        expect(fetchedArticle.text).toBe('Article for ID test');
    });

    it('should return all articles in the feed /get:id', async () => {
        //call GET /articles/id with the chosen id
        // validate that the correct article is returned
        // test article expected id, author, post
        //await new Promise(resolve => setTimeout(resolve, 400));
        const res = await agent
            .get('/articles/');

        expect(res.status).toBe(200);
        const articles = res.body.articles;
        expect(Array.isArray(articles)).toBe(true);
        expect(articles.length).toBeGreaterThan(0);
    });
});

