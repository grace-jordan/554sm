const articled = require('./articleSchema')
const profiled = require('./profileSchema')
const uploadImage = require('./uploadCloudinary');

function numbers () {
    return Math.floor(Math.random() * 1_000_000_000);
}

/*let allArticles = [
    { pid: 12, author: 'gracie', text: 'post 1!', date: new Date() , comments: [ ] },
    { pid: 12, author: 'gracie', text: 'Hello world', date: new Date(), comments: [ ] },
    { pid: 12, author: 'gracie', text: 'posted welps', date: new Date(), comments: [ ] }
]*/


async function getArticles(req,res) {
    const id = req.params.id

    // if an id number was entered
    if (id && !isNaN(Number(id))) {
        const article = await articled.findOne({ pid: Number(id) });
        if (!article) {
            return res.status(409).send({ message: 'article doesnt exist' })
        }
        return res.send({articles: [article]})
    }

    // if it was a username
    if (id && isNaN(Number(id))) {
        const articles = await articled.find({ author: id })
        return res.send({ articles })
    }

    //if no id
    const username = req.username;
    const profile = await profiled.findOne({ username });
    // get the authors in your feed
    const feedAuthors = [username, ...profile.following]
    // https://www.mongodb.com/docs/manual/reference/operator/query/in/
    const feedArticles = await articled
    .find({ author: { $in: feedAuthors } })
    .limit(10)
    .sort({ date: -1 });
    return res.send({ articles: feedArticles })

} 

async function putArticles(req,res) {
    const {text, commentID} = req.body;
    const articleId = req.params.id
    const username = req.username;

    if (!text) {
        return res.status(409).send({ message: "text is required" });
    }
    
    const article = await articled.findOne({ pid: articleId });

    if (!article) {
        return res.status(409).send({ message: "article doesn't exist"});
    }

    // if comment exists, add comment
    if (commentID != undefined) {
        if (commentID == -1) {
            const newComment = {
                cid: numbers(),
                author: username,
                text: text,
                date: new Date()
            }
            article.comments.push(newComment);
            await article.save();
            return res.send({ articles: [article] });
        }

        // else, edit existing comment
        const comment = article.comments.find( (c) => String(c.cid) == String(commentID) );
        if (!comment) {
            return res.status(409).send({ message: "comment doesn't exist"});
        }

        if (comment.author != username) {
            return res.status(401).send({ message: "user not authorized to edit this comment"});
        }

        comment.text = text;
        comment.date = new Date();
        article.markModified('comments');
        await article.save();
        return res.send({ articles: [article] });
    }

    // edit article text
    if (article.author !== username) {
        return res.status(401).send({ message: "user not authorized to edit this article"});
    }
    article.text = text;
    await article.save();
    return res.send({ articles: [article] });

} 

async function article(req,res) {
    const text = req.body.text;
    const author = req.username;
    const imageUrl = req.fileurl || null;

    if (!text) {
        return res.status(409).send({ message: "text is required" });
    }

    const newArt = await articled.create({
        pid: numbers(),
        author,
        text: req.body.text,
        date: new Date(),
        comments: [ ],
        img: imageUrl
    })

    //const allArt = await articled.find();
    res.send(newArt)
}

module.exports = (app) => {
    // so the user can upload a phtoto w the article
    app.post('/article',uploadImage('postImage'), article);
    // express 5 issues
    // have to replace id with wildcard :?
    // or else my whole thing breaks
    // ask me how i know LOL
    app.get('/articles{/:id}', getArticles);
    app.put('/articles/:id', putArticles);
}