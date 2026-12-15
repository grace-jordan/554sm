import './sidebar.component.css';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Clear } from './sidebar.utli';
import { useNavigate } from 'react-router-dom';
import { addFriendUtility } from './sidebar.utli';
import peach from '/peach.jpg';

function Sidebar({ onFriendsChange }) {
  const [userInfo, setUserInfo] = useState(null);
  const [friends, setfriends] = useState([]);
  const [newFriend, setnewFriends] = useState('');
  const [newStat, setnewStat] = useState('');
  const nav = useNavigate();
  const [error, setError] = useState('');
  const [avatarr, setAvatar] = useState(null);
  const [headline, setHeadline] = useState('');
  
  
  useEffect(() => {

    const loadUserAndFriends = async () => {
      const storedUser = localStorage.getItem('userInfo');
      if (!storedUser) return;

      const parsedUser = JSON.parse(storedUser);
      setUserInfo(parsedUser);

      // Load friends' info
      const res = await fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/following/`, {
        credentials: "include"
      });

      if (!res.ok) return;
      const data = await res.json();

      const usernames = data.following || [];
      const friendObjects = await Promise.all(
        usernames.map(async (username) => {
          //const username = userObj.username;

          let headline = "No status yet";

          const hRes = await fetch(
              `https://finalgj27-525c0cb196ca.herokuapp.com/headline/${username}`,
              { credentials: "include" }
            );
            if (hRes.ok) {
              const h = await hRes.json();
              headline = h.headline;
            }

            let avatar = null;

            const aRes = await fetch(
              `https://finalgj27-525c0cb196ca.herokuapp.com/avatar/${username}`,
              { credentials: "include" }
            );
            if (aRes.ok) {
              const a = await aRes.json();
              avatar = a.avatar || null; // Cloudinary URL
            }

             return {
            username,
            status: headline,
            img: avatar,
          };
        })
      );

      setfriends(friendObjects);
      onFriendsChange(usernames);
    };

    loadUserAndFriends();
  }, []);

  useEffect(() => {
    async function loadAvatar() {
      if (!userInfo || !userInfo.username) 
        return;
      const res = await fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/avatar/${userInfo.username}`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const data = await res.json();
      setAvatar(data.avatar); // Cloudinary URL
    }
    loadAvatar();
  }, [userInfo]);

   useEffect(() => {
    async function loadheadline() {
      if (!userInfo || !userInfo.username) 
        return;
      const res = await fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/headline/${userInfo.username}`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const data = await res.json();
      setHeadline(data.headline); // Cloudinary URL
    }
    loadheadline();
  }, [userInfo]);
  

  const handleAddFriend = async () => {
    const result = await addFriendUtility(friends, newFriend);

    if (!result.success) {
      setError(result.message);
      return;
    }


    setfriends(result.updatedFriends);
    setnewFriends('');
    onFriendsChange(result.updatedFriends.map(f => f.username));
  };



  //https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter
  const handleRemoveFriend = async (index) => {
    const friendToRemove = friends[index].username;
    const res = await fetch(
      `https://finalgj27-525c0cb196ca.herokuapp.com/following/${friendToRemove}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    if (!res.ok) {
      const err = await res.json();
      setError(err.message || "Error removing friend");
      return;
    }

    const data = await res.json();
    const updatedUsernames = data.following; 

    // Filter down locally
    const updatedObjects = friends.filter((f) =>
      updatedUsernames.includes(f.username)
    );

    setfriends(updatedObjects);
    onFriendsChange(updatedUsernames);
  };

  // the clear button
  const handleClear = async () => {
    await Clear();
    nav('/');
  }

  const handlenewStat = async () => {
    if (newStat === '') 
      return;

    // Update the user info in state
    const res = await fetch(
    `https://finalgj27-525c0cb196ca.herokuapp.com/headline`,
    {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ headline: newStat }),
    }
  );

    if (res.ok) {
      const data = await res.json();

      const updatedUser = { ...userInfo, status: data.headline };
      setUserInfo(updatedUser);

      localStorage.setItem("userInfo", JSON.stringify(updatedUser));
      setnewStat("");
  }

  

};


  if (!userInfo) {
    return <div>Loading...</div>;
  }

  return (
    <div className="side">
      <div>
        <button id="link" onClick={() => handleClear()}>Logout</button><br />
        <Link to="/profile" id="link2">Profile</Link>
      </div>

      <div>
        <img src={avatarr ? avatarr : peach} alt="pfp" id="sidepfp" />
        <p id="pstat" >{headline ? headline : "Summer Days!!"}</p>
        <input type="text" id="statup" value={newStat} placeholder="Change Status" onChange={(e) => setnewStat(e.target.value)}/>
        <button id="updbutt" onClick={handlenewStat}>Update</button>
      </div>

      <div id="friendsList">
        {friends.length > 0 ? (
          // again, makes it easier to loop through
          friends.map((f, index) => (
            <div className="friend" key={index}>
              <img src={f.img|| peach} alt={f.name} className="friend-pfp" />
              <div className="friend-info">
                <b>{f.username}</b>
                <p>{f.status}</p>
                <button className="remove-btn" onClick={() => handleRemoveFriend(index)}>
                  Remove
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No friends yet — add one below!</p>
      )}
      </div>

      <div className="add-friend">
        <input
          type="text"
          value={newFriend}
          onChange={(e) => setnewFriends(e.target.value)}
          placeholder="Add friend..."
          id="addF"
        />
        
        <button id="updbutt" onClick={handleAddFriend}>Add</button>
        <br /><br />
        <b>{error && <span>{error}</span>}</b>
      </div>
    </div>
  );
}

export default Sidebar;