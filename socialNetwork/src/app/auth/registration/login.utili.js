
export async function hLogin (username, logPass) {
    

    const res = await fetch('https://finalgj27-525c0cb196ca.herokuapp.com/login', {  
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',  // if using cookies
            body: JSON.stringify({ username, password: logPass })
        });

    const data = await res.json();   
    
    if (!res.ok) {
        return { success: false, message: 'No account with that username or wrong password' };
    }

    localStorage.setItem('userInfo', JSON.stringify(data));
    return { success: true, userInfo: data };

}
