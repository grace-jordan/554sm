

export async function getPost(userInfo, friendsUsernames = []) {
    if (!userInfo) 
        return { success: false, userPosts: [] };


    const res = await fetch('https://finalgj27-525c0cb196ca.herokuapp.com/articles', {
        method: 'GET',
        credentials: 'include', // cookies
    });

    if (!res.ok) {
        const errData = await res.json();
        return { success: false, message: errData.message || 'Failed to fetch posts', userPosts: [] };
    }

    const data = await res.json();

    const allArticles = data.articles || [];

    // Format user posts
    const userPosts = allArticles
        .filter(post => post.author === userInfo.username)
        .map(post => ({
            pid: post.pid,
            text: post.text,
            author: post.author,
            date: new Date(post.date).toISOString(),
            image: post.img || null,
            comments: post.comments || []
        }));
    // debug
    //console.log("UserInfo:", userInfo);
    //console.log("Articles from backend:", allArticles);
     let friendPosts = [];
    if (friendsUsernames && friendsUsernames.length > 0) {
        friendPosts = await Promise.all(
            friendsUsernames.map(async friendUsername => {
                const res = await fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/articles/${friendUsername}`, {
                    method: 'GET',
                    credentials: 'include'
                });
                const posts = (await res.json()).articles || [];
                return posts.map(post => ({
                    pid: post.pid,
                    text: post.text,
                    author: post.author,
                    date: new Date(post.date).toISOString(),
                    image: post.img || null,
                    comments: post.comments || []
                }));
            })
        );
        friendPosts = friendPosts.flat();
    }


    // Combine user + friend posts and sort by date
    const allPosts = [...userPosts, ...friendPosts].sort((a, b) => new Date(b.date) - new Date(a.date));

    return { success: true, userPosts: allPosts };
}


export function filterPosts (currPosts, search) {

    const lower = search.toLowerCase();

    return currPosts.filter(post =>
        ((post.text || "").toLowerCase().includes(lower)) ||
        ((post.author || "").toLowerCase().includes(lower))
    );
}
