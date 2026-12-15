import React, { useState } from 'react';
//https://api.reactrouter.com/v7/functions/react_router.useNavigate.html
import { useNavigate } from 'react-router-dom';
import './login.component.css'
import { hLogin } from './login.utili';

export default function LoginComponent()  {

    // for validation and being able to log in
    const [username, setUsername] = useState('');
    const [logPass, setlogPass] = useState('');
    // controls whether the login or the register section is shown
    const [showRegister, setShowRegister] = useState(false);
    const [regisData, setregisData] = useState({
        Name: '',
        Username: '',
        Email: '',
        Phone: '',
        Zip: '',
        dob: '',
        Pass: '',
        PassC: ''
    });


    const [error, seterror] = useState('');
    const [regerror, setregerror] = useState('');
    const nav = useNavigate();

    
    /*https://docs.react-async.com/ */
    const handleSubmit = async(e) => {
        /*https://www.robinwieruch.de/react-preventdefault/*/
        e.preventDefault();
        const result = await hLogin(username, logPass)
        if (result.success) {
            nav('/main');
        } else {
            seterror(result.message);
        }
            
    }
    

    const hRegis = async (e) => {
        e.preventDefault();
        setregerror('');

        if (regisData.Pass != regisData.PassC) {
        setregerror("Passwords must match");
        return;
        }

       if (!regisData.Name || !regisData.Username || !regisData.Email || !regisData.Phone || !regisData.Zip || !regisData.Pass) {
            setregerror("Fill in missing fields");
            return;
        } 

        /*
        const res = await fetch('https://jsonplaceholder.typicode.com/users');
        const users = await res.json();

        https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find
        const user = users.find(
        (u) => u.username?.toLowerCase() == regisData.Username?.toLowerCase());
        if (user) {
            setregerror('Duplicate username' );
            return;
        } */

        const res = await fetch('https://finalgj27-525c0cb196ca.herokuapp.com/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: "include",
            body: JSON.stringify({
                username: regisData.Username,
                password: regisData.Pass,
                email: regisData.Email,
                phone: regisData.Phone,
                zipcode: regisData.Zip,
                dob: regisData.dob,
                Name: regisData.Name
            })
        });

        const data = await res.json();

        if (!res.ok) {
            setregerror(data.message || 'Registration failed');
            return;
        }

        localStorage.setItem('userInfo', JSON.stringify(data));
        nav('/main');
    }
    


    return (
        <div className="cont">
            <div>
                    {!showRegister && (<>
                    <h1>Login</h1>
                    <h2>Sign in with Google! <a href="https://finalgj27-525c0cb196ca.herokuapp.com/auth/google">Click here</a></h2> 
                    <form id = "form1" className="customPost" onSubmit={handleSubmit}>
                        <label>Username: </label><br/>
                        <input type="text" value={username} 
                            onChange={(e) =>setUsername(e.target.value)} placeholder='username' required/>
                        <br/><br/>
                        <label>Password:</label><br/>
                        <input type="password" name="Password" value={logPass} 
                            onChange={(e) =>setlogPass(e.target.value)} placeholder='password'required/*pattern="[a-zA-Z0-9]{2,}" *//>
                        <br/><br/>
                        <input type="submit" value="Login" id="butt1" required/><br/>
                        <p className='err'>
                            {error}
                        </p>
                        </form>
                        
                        <p className="switch-link" onClick={() => setShowRegister(true)}><br/>Don't have an account? <br/>Click to register!</p>
                    </>)}

                    {showRegister && (<>
                    <h1>Register</h1>
                    <form onSubmit={hRegis} className="customPost" id = "form2" /*onsubmit="return false"*/>
                        {/*https://www.w3schools.com/react/react_es6_spread.asp*/
                        /*https://www.geeksforgeeks.org/reactjs/react-onchange-event/*/}
                        <label>Display Name: </label><br/>
                        <input type="text" name="Name" value={regisData.Name} onChange={(e) =>setregisData({...regisData, Name: e.target.value})} placeholder='display name' required/>
                        <br/><br/>
                        <label>Username: </label><br/>
                        <input type="text" name="Username" value={regisData.Username} 
                            onChange={(e) =>setregisData({...regisData, Username: e.target.value})} pattern="[a-zA-Z0-9]{2,}"  placeholder='pete' required/>
                        <br/><br/>
                        <label>Email Address: </label><br/>
                        <input type="email" name="Email" value={regisData.Email} onChange={(e) =>setregisData({...regisData, Email: e.target.value})} placeholder='test@test.com' required/>
                        <br/><br/>
                        <label>Phone Number:</label><br/>
                        <input type="tel" name="Phone Number" value={regisData.Phone} onChange={(e) =>setregisData({...regisData, Phone: e.target.value})} pattern='[0-9]{3}-[0-9]{3}-[0-9]{4}' placeholder='123-4456-7890' required/>
                        <br/><br/>
                        <label>Zipcode (US):</label><br/>
                        <input type="text" name="Zipcode" value={regisData.Zip} onChange={(e) =>setregisData({...regisData, Zip: e.target.value})} pattern='[0-9]{5,}' placeholder='77030' required/>
                        <br/><br/>
                        <label>Date of Birth:</label><br/>
                        <input type="date" name="dob" value={regisData.dob} onChange={(e) =>setregisData({...regisData, dob: e.target.value})} max={new Date().toISOString().split("T")[0]} required/>
                        <br/><br/>
                        <label>Password:</label><br/>
                        <input type="password" name="Password" value={regisData.Pass} onChange={(e) =>setregisData({...regisData, Pass: e.target.value})} pattern="[a-zA-Z0-9]{2,}" placeholder='password' required/>
                        <br/><br/>
                        <label>Password Confirmation:</label><br/>
                        <input type="password" name="Password Confirmation" value={regisData.PassC} onChange={(e) =>setregisData({...regisData, PassC: e.target.value})}
                            />
                        <br/><br/>
                        <p className='err'>{regerror}</p>
                        <br/><input type="submit" value="Register" id="butt2" required/><br/>
                    </form>
                    <p className="switch-link" onClick={() => setShowRegister(false)}>Already have an account? Login here!</p>
                    </>)}
                    
            </div>
        </div>

    )
}
