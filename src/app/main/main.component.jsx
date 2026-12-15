import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import './main.component.css';
import Sidebar from './sidebar.component';
import { getPost, filterPosts } from './main.utli';
import { useState, useEffect, useRef } from 'react';


function MainPage() {

    const [userInfo, setuserInfo] = useState(null);
    // on phones the sidebar slides in and out; this tracks whether it's open
    const [menuOpen, setMenuOpen] = useState(false);

    const [currPosts, setcurrPosts] = useState([]);
    const [newPosts, setnewPosts] = useState('');
    const [search, setSearch] = useState('');
    const [friends, setfriends] = useState([]);
    const [comment, setcomment] = useState({});
    const fileInput = useRef(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const [editingPostIndex, setEditingPostIndex] = useState(null);
    const [editPostText, setEditPostText] = useState("");
    const [editingComment, setEditingComment] = useState({ postIndex: null, commentIndex: null });
    const [editCommentText, setEditCommentText] = useState("");
    const [visibleCount, setVisibleCount] = useState(10);


    useEffect(() => {
        const fetchUser = async () => {
            const res = await fetch("/auth/me", {
                credentials: "include"
            });

            if (res.ok) {
                const data = await res.json();
                const username = data.username
                localStorage.setItem('userInfo', JSON.stringify({username: username}));
                setuserInfo({username});
            }
            
        };
    fetchUser();
    }, []);
    // the get posts for the main feed
    useEffect(() => {
        if (!userInfo) 
            return;

        const fetchPosts = async () => {
            const results = await getPost(userInfo, friends);

            setcurrPosts(results.userPosts || []);
            console.log("Fetched Posts with image:", results.userPosts);
        };
    fetchPosts();
    }, [userInfo, friends]);

        
    const handlenewPosts = async () => {
        // a lot of changes since we have to make the frontend work with the backend
        if (newPosts.trim() == '') return;
    
        const formData = new FormData();
        formData.append("text", newPosts);
        if (selectedFile) 
            formData.append("postImage", selectedFile);

        const res = await fetch("/article", {
            method: "POST",
            credentials: "include",
            body: formData

        });

        if (res.ok) {
            const data = await res.json();

            setcurrPosts(prevPosts => [
            {
                pid: data.pid,
                text: data.text,
                author: data.author,
                date: new Date(data.date).toISOString(),
                image: data.img || null
            },
            ...prevPosts // keep existing posts
        ]);
  
            //setcurrPosts(data.articles || []);
            setnewPosts("");
            setSelectedFile(null);
            setPreview(null);
        } else {
            const errData = await res.json();
            setError(errData.message || "Failed to post article");
        }

 
    };

    const handleEditComment = async (postIndex, commentIndex, text) => {
        const post = currPosts[postIndex];
        console.log("Post object:", post);
        if (!post) 
            return;

        const cid = comment[postIndex].comments[commentIndex].cid;

        const res = await fetch(`/articles/${post.pid}`, {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, commentID: cid })
        });

        if (!res.ok) {
            const errData = await res.json();
            setError(errData.message || "Failed to update comment");
            return;
        }
        console.log("cid:", cid);
        const data = await res.json();
        const updatedPost = data.articles.find(a => a.pid === post.pid);

        setcurrPosts(prev => {
            const newPosts = [...prev];
            newPosts[postIndex] = {
                ...newPosts[postIndex],
                comments: updatedPost.comments
            };
            return newPosts;
        });

        setcomment(prev => ({
            ...prev,
            [postIndex]: {
                ...prev[postIndex],
                comments: updatedPost.comments,
                temp: ""
            }
        }));

        setEditingComment({ postIndex: null, commentIndex: null });
        setEditCommentText("");

    };



    const clearPosts = () => {
        setnewPosts('');
        setSelectedFile(null);
        setPreview(null);
        if (fileInput.current) 
            fileInput.current.value = ''; 
    };

    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter
    // for the search section
    const filterP = filterPosts(currPosts, search);


    // make the file upload a "button"
    const handleButtonCLick = () => {
        fileInput.current.click();
    }; 

    const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith("image/")) {
        setSelectedFile(file);
        setPreview(URL.createObjectURL(file));
    } else {
        // you can only upload images so there doesn't really need to be an error
        setError("Please select an image file.");
        setSelectedFile(null);
        setPreview(null);
    }
    };

    // comments feature placeholder
    const handleAddComments = async (postIndex, text) => {
        if (text.trim() === '') return;

        // rewrite
        // will add the comment to the specific post (prev[postIndex])
        const post = currPosts[postIndex];
        console.log("Post object:", post);
        if (!post) return;

        const res = await fetch(`/articles/${post.pid}`, {
            method: "PUT",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: text,
                commentID: -1 // tells backend to add a new comment
            })
        });

        if (!res.ok) {
            const errData = await res.json();
            setError(errData.message || "Failed to add comment");
            return;
        }

        const data = await res.json();
        // backend returns single article, but i made this a while ago and i dont want to change it LOL
        const updatedPost = data.articles.find(a => a.pid === post.pid);

        if (
            !updatedPost) return;

        // update frontend state
        setcurrPosts(prev => {
            const newPosts = [...prev];
            newPosts[postIndex] = {
                ...newPosts[postIndex],
                comments: updatedPost.comments
            };
            return newPosts;
        });

            // clear any temporary input for this post
        setcomment(prev => ({ ...prev, [postIndex]: { temp: "", comments: updatedPost.comments } }));
    };

    useEffect(() => {
        if (currPosts.length === 0) return;

        const initialComments = {};
        currPosts.forEach((post, index) => {
            initialComments[index] = { temp: "", comments: post.comments || [] };
        });
        setcomment(initialComments);
    }, [currPosts]);
    
    if (!userInfo) {
    return <div>Loading...</div>;
  }
    //object:", post);
    
    return (

        <div className={`main-container${menuOpen ? ' menu-open' : ''}`}>
            {/* these two only show up on phones (see main.component.css) */}
            <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
                {menuOpen ? '✕' : '☰'}
            </button>
            <div className="menu-backdrop" onClick={() => setMenuOpen(false)}></div>
            <Sidebar onFriendsChange={setfriends} />

            <div className='content'>
            
                <div id='newPosts'>
                    <input type="text" id="newp" value={newPosts} onChange={(e) => setnewPosts(e.target.value)} placeholder="Thoughts??"/>
                    {preview && (<img src={preview} alt="Preview" style={{ width: "80px", height: "80px", objectFit: "cover", borderRadius: "8px", marginLeft: "10px",}} /> )}
                    <input type="file" accept="image/*" ref={fileInput} onChange={handleFileChange} style={{ display: 'none'}}/>
                    <button id='postbutt' onClick={handleButtonCLick}>Upload A Pic!</button>
                    <button id='postbutt' onClick={() => handlenewPosts()}>Post</button>
                    <button id='canbutt' onClick={() => clearPosts()}>Cancel</button>
                        Add a new post!
                        <br/><b>{error && <span>{error}</span>}</b>
                </div>
                    
                <div id='search'>
                    <input type="text" name="searchPost" id="s1" placeholder='Search Here' value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>  
                {/*https://react.dev/learn/rendering-lists*/}
                <Container id='posts'>
                    {filterP.slice(0, visibleCount).map((post, index) => (
                        <Row key={index}>
                            <Col className={`customPost ${post.author === userInfo.username ? 'ownPost' : 'friendPost'}`}>
                                {post.image && <img className="pics" src={post.image} height={100} width={100} alt={`photo ${index}`} />}
                                {editingPostIndex === index ? (
                                    <div>
                                        <input
                                            type="text"
                                            value={editPostText}
                                            onChange={(e) => setEditPostText(e.target.value)}
                                        />

                                        <button
                                            onClick={async () => {
                                                const post = currPosts[index];

                                                const res = await fetch(`/articles/${post.pid}`, {
                                                    method: "PUT",
                                                    credentials: "include",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({ text: editPostText })
                                                });

                                                if (!res.ok) {
                                                    const errData = await res.json();
                                                    setError(errData.message || "Failed to update post");
                                                    return;
                                                }

                                                const data = await res.json();
                                                const updatedPost = data.articles.find(a => a.pid === post.pid);

                                                setcurrPosts(prev => {
                                                    const newPosts = [...prev];
                                                    newPosts[index] = updatedPost;
                                                    return newPosts;
                                                });

                                                setEditingPostIndex(null);
                                            }}
                                        >
                                            Save
                                        </button>

                                        <button onClick={() => setEditingPostIndex(null)}>Cancel</button>
                                    </div>
                                ) : (
                                    <p><b>{post.author}</b> — {post.text}</p>
                                )}

                                <small>{new Date(post.date).toLocaleString()}</small>
                                <br /><br />

                                {/*Comments*/}
                                
                                <div className="commS">
                                    <b>COMMENTS</b><br/><br/>
                                    <div className="comment-list">
                                        {comment[index]?.comments?.map((c, i) => (
                                            <div key={i} className="comment-bubble">
                                                {editingComment.postIndex === index && editingComment.commentIndex === i ? (
                                                    <>
                                                        <input type="text" value={editCommentText} onChange={(e) => setEditCommentText(e.target.value)}/>
                                                        <button
                                                            onClick={() => handleEditComment(index, i, editCommentText)}
                                                        >
                                                            Save
                                                        </button>

                                                        <button onClick={() => setEditingComment({ postIndex: null, commentIndex: null })}>
                                                            Cancel
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="comment-author">{c.author}</span>
                                                        <span className="comment-text">{c.text}</span>
                                                        {c.author === userInfo.username && (
                                                            <button
                                                                className="small-edit"
                                                                onClick={() => {
                                                                    setEditingComment({ postIndex: index, commentIndex: i });
                                                                    setEditCommentText(c.text);
                                                                }}
                                                            >
                                                                Edit
                                                            </button>
                                                        )}
                                                    </>
                                                )}

                                            </div>
                                        ))}

                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Write a comment..."
                                        value={comment[index]?.temp || ""}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setcomment(prev => ({
                                                ...prev,
                                                [index]: { ...prev[index], temp: val, comments: prev[index]?.comments || [] }
                                            }));
                                        }}
                                    />

                                    <br /> <button className="postb" onClick={() => handleAddComments(index, comment[index]?.temp || "")}>
                                        Comment
                                    </button>
                                    
                                    
                                </div>

                                {/* Like / Edit */}
                                <button className="postb" onClick={(e) => e.target.classList.toggle('liked')}>Like</button>
                                {post.author === userInfo.username && 
                                <button className="postb"
                                onClick={() => {
                                    setEditingPostIndex(index);
                                    setEditPostText(post.text);
                                }}
                                >Edit</button>}
                            </Col>
                        </Row>
                    ))}
                </Container>
                {visibleCount < filterP.length && (
                    <div className="load-more-wrapper">
                        <button
                            className="postb"
                            onClick={() => setVisibleCount(prev => prev + 10)}
                        >
                            Load More Posts
                        </button>
                    </div>
                )}
            </div>
        </div>

    );

}

export default MainPage