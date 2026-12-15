
export async function hLogin (username, logPass) {
    

    let res;
    try {
        res = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',  // if using cookies
            body: JSON.stringify({ username, password: logPass })
        });
    } catch {
        return { success: false, message: 'Could not reach the server, check your connection' };
    }

    // check this first: a failed login comes back as plain text ("Unauthorized"), not json
    if (!res.ok) {
        return { success: false, message: 'No account with that username or wrong password' };
    }

    const data = await res.json();

    localStorage.setItem('userInfo', JSON.stringify(data));
    return { success: true, userInfo: data };

}
