import React, { useState, useEffect, useRef } from "react";
// got from npmjs site, the toast stuff
import { ToastContainer, toast } from 'react-toastify';
import { Link } from "react-router-dom";
import './profile.component.css';
import peach from '/peach.jpg';
//import pullInfo from "./profile.ulti";

function Profile() {
  const [userInfo, setUserInfo] = useState(null);
  const [formData, setFormData] = useState({
    Name: "",
    Email: "",
    Phone: "",
    Zip: "",
    Pass: "",
    PassC: "",
  });
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");
  const fileInput = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [_, setPreview] = useState(null);
  const [showSaveButton, setShowSaveButton] = useState(false);

  //const storedUser = pullInfo();
  async function fetchProfile() {
      const uRes = await fetch("https://finalgj27-525c0cb196ca.herokuapp.com/username", {
        credentials: "include"
      });
      const uData = await uRes.json();
      const username = uData.username;

      let display, email, phone, zip, dob, avatar;

      const [dRes, eRes, pRes, zRes, dobRes, aRes] = await Promise.all([
      fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/display/${username}`, { credentials: "include" }),
      fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/email/${username}`,   { credentials: "include" }),
      fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/phone/${username}`,   { credentials: "include" }),
      fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/zipcode/${username}`, { credentials: "include" }),
      fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/dob/${username}`,     { credentials: "include" }),
      fetch(`https://finalgj27-525c0cb196ca.herokuapp.com/avatar/${username}`,     { credentials: "include" })
    ]);

    if (dRes.ok) 
      display = (await dRes.json()).display;
    if (eRes.ok) 
      email = (await eRes.json()).email;
    if (pRes.ok) 
      phone = (await pRes.json()).phone;
    if (zRes.ok) 
      zip  = (await zRes.json()).zipcode;
    if (dobRes.ok) 
      dob = (await dobRes.json()).dob;
    if (aRes.ok)
      avatar = (await aRes.json()).avatar;

    dob = new Date(dob).toISOString().substring(0, 10)

    // Update state
    setUserInfo({
      Name: display || "",
      Username: username,
      Email: email || "",
      Phone: phone || "",
      Zip: zip || "",
      dob: dob || "",
      Pass: "******",  // Placeholder for password
      avatar: avatar || ""
    });

    setFormData({
      Name: display || "",
      Username: username,
      Email: email || "",
      Phone: phone || "",
      Zip: zip || "",
      Pass: "",
      PassC: ""
    });

  }
  
  useEffect(() => {
    fetchProfile();
  }, []);

  const censoredPassword = userInfo?.Pass ? "*".repeat(userInfo.Pass.length) : "******";

  // instead of having the file button, I want to have a "button"
  const handleFileClick = () => {
    fileInput.current.click();
    setShowSaveButton(true);
  };

  // have to change the file into the url
  // https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    // make it so you can only attach images
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);                   // the real file
      setPreview(URL.createObjectURL(file));
    }
  };

  const uploadAvatar = async () => {
    if (!selectedFile) {
        setErrors("Please choose an image first!");
        return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);   

      const res = await fetch("https://finalgj27-525c0cb196ca.herokuapp.com/avatar", {
          method: "PUT",
          credentials: "include", 
          body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setUserInfo(prev => ({ ...prev, avatar: data.avatar })); 
        setSelectedFile(null);
        toast("Avatar uploaded successfully!");
      } else {
        toast("Failed to upload avatar.");
      }
      setShowSaveButton(false);
  };

  // to make sure only check if the specific imput box has been edited
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};

    if (formData.Name && formData.Name !== userInfo?.Name && formData.Name.replace(/\s/g, "").length < 2) {
      newErrors.Name = "Must have at least 2 characters";
    }

    if (formData.Email && formData.Email !== userInfo?.Email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.Email)) {
      newErrors.Email = "Invalid email format";
    }

    if (formData.Phone && formData.Phone !== userInfo?.Phone && !/^\d{3}-\d{3}-\d{4}$/.test(formData.Phone)) {
      newErrors.Phone = "Must match 000-000-0000 format";
    }

    if (formData.Zip && formData.Zip !== userInfo?.Zip && !/^\d{5}$/.test(formData.Zip)) {
      newErrors.Zip = "Zip must be 5 numbers";
    }

    if (formData.Pass && formData.Pass !== userInfo?.Pass && formData.Pass.length < 2) {
      newErrors.Pass = "Must be at least 2 characters";
    }

    if (formData.Pass && formData.Pass !== formData.PassC) {
      newErrors.PassC = "Passwords must match";
    }

    return newErrors;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys
    // if the array length is more than 0
    if (Object.keys(validationErrors).length > 0) return;

    // if any of the data was changed, update the saved info
    const updates = {};
  if (formData.Name && formData.Name !== userInfo?.Name) updates.display = formData.Name;
  if (formData.Email && formData.Email !== userInfo?.Email) updates.email = formData.Email;
  if (formData.Phone && formData.Phone !== userInfo?.Phone) updates.phone = formData.Phone;
  if (formData.Zip && formData.Zip !== userInfo?.Zip) updates.zipcode = formData.Zip;
  if (formData.Pass && formData.Pass !== userInfo?.Pass) updates.password = formData.Pass;

  const endpointMap = {
    display: "/display",
    email: "/email",
    phone: "/phone",
    zipcode: "/zipcode",
    password: "/password",
  };

  let backendErrors = [];

  for (const [key, value] of Object.entries(updates)) {

    const res = await fetch(`https://finalgj27-525c0cb196ca.herokuapp.com${endpointMap[key]}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: value }),
    });

    if (!res.ok) {
      const errData = await res.json();
      backendErrors.push(errData.message || `Failed to update ${key}`);
    } else {
      // update userInfo state in backend
      setUserInfo(prev => ({ ...prev, [key === "display" ? "Name" : key === "zipcode" ? "Zip" : key === "password" ? "Pass" : key]: value }));
    }

  }


  if (backendErrors.length > 0) {
    setErrors({ backend: backendErrors.join(", ") });
    return;
  }
  await fetchProfile();
  // Clear password fields and errors
  setFormData(prev => ({ ...prev, Pass: "", PassC: "" }));
  setErrors({});
  setSuccessMsg("Information updated successfully!");
  setTimeout(() => setSuccessMsg(""), 5000);

  };
  if (!userInfo) {
    return <div>Loading...</div>;
  }

  return (
    <div className="everything">
      <div className="mainpfpstuff">

          <img src={userInfo.avatar || peach} alt="pfp" className="pfp"/>
        
        <input type="file" accept="image/*" ref={fileInput} onChange={handleFileChange} style={{ display: 'none'}}/>
        <button id='updbutt' onClick={handleFileClick}>Click to Update PFP!</button>
        {showSaveButton && ( <button onClick={uploadAvatar}>Click to Save new PFP</button> )}
        <Link to="/main" className="back">Main Page</Link>
      </div>

      <div className="both">
        <div className="updateside">
          <h2>Update Info</h2>
          <form onSubmit={handleSubmit}>
            <p>
              <label>Display Name:</label><br/>
              <input
                type="text" name="Name" onChange={handleChange}
              />
              <span className="error">{errors.Name}</span>
            </p>
            <p>
              <label>Email Address:</label><br/>
              <input
                type="email" name="Email" onChange={handleChange}
              />
              <span className="error">{errors.Email}</span>
            </p>
            <p>
              <label>Phone Number:</label><br/>
              <input
                type="tel" name="Phone" onChange={handleChange}
              />
              <span className="error">{errors.Phone}</span>
            </p>
            <p>
              <label>Zipcode (US):</label><br/>
              <input
                type="text" name="Zip" onChange={handleChange}
              />
              <span className="error">{errors.Zip}</span>
            </p>
            <p>
              <label>Password:</label><br/>
              <input
                type="password" name="Pass" onChange={handleChange}
              />
              <span className="error">{errors.Pass}</span>
            </p>
            <p>
              <label>Confirm Password:</label><br/>
              <input
                type="password" name="PassC" onChange={handleChange}
              />
              <span className="error">{errors.PassC}</span>
            </p>
            <input type="submit" value="Update" />
            <br /><span className="success">{successMsg}</span>
          </form>
         
          
        </div>

        <div className="currentInfo">
          <h2>Currently Saved Information</h2>
          <p><strong>Display Name:</strong> {userInfo?.Name || userInfo?.Username || 'N/A'}</p>
          <p><strong>Username:</strong> {userInfo?.Username || 'N/A'}</p>
          <p><strong>Email:</strong> {userInfo?.Email || 'N/A'}</p>
          <p><strong>Phone:</strong> {userInfo?.Phone || 'N/A'}</p>
          <p><strong>Zipcode:</strong> {userInfo?.Zip || 'N/A'}</p>
          <p><strong>Date of Birth:</strong> {userInfo?.dob || 'N/A'}</p>
          <p><strong>Password:</strong> {censoredPassword}</p>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}

export default Profile;
