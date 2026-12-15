

export async function Clear () {
  const res = await fetch("https://finalgj27-525c0cb196ca.herokuapp.com/logout", {
    method: "PUT",
    credentials: "include"
  });

  if (!res.ok) {
    console.warn("Backend logout failed");
  }

  localStorage.removeItem('userInfo');
  return {success: true};
}

export async function addFriendUtility(allFriends, newFriendName) {
  if (!newFriendName?.trim()) {
    return { success: false, message: "No friend name provided" };
  }

  const res = await fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/following/${newFriendName}`, {
            method: "PUT",
            credentials: "include",
        });

    if (!res.ok) {
      const err = await res.json();
      return { success: false, message: err.message || "Error adding friend" };
    }

    const data = await res.json();

    const friendObjs = await Promise.all(
      data.following.map(async (username) => {
        
        // get headline
        let headline = "No status yet";
        const headRes = await fetch(
          `https://finalgj27-525c0cb196ca.herokuapp.com/headline/${username}`,
          { credentials: "include" }
        );

        
        if (headRes.ok) {
          const h = await headRes.json(); 
          headline = h.headline;
        }

        let avatar = null;
        const avatarRes = await fetch(
          `https://finalgj27-525c0cb196ca.herokuapp.com/avatar/${username}`,
          { credentials: "include" }
        );

        if (avatarRes.ok) {
          const av = await avatarRes.json();
          avatar = av.avatar;
        }
        return {
          username,
          status: headline,
          img: avatar
        };
      })
    );

  return {
    success: true,
    updatedFriends: friendObjs
  };

}