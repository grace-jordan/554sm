import './App.css'
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import LoginComponent from './app/auth/registration/login.component'
import MainPage from './app/main/main.component';
import Profile from './app/main/profile/profile.component';

function App() {

  return (
    <>
    <Router>
      <Routes>
        <Route path="/" element={<LoginComponent/>} />
        <Route path="/main" element={<MainPage/>} />
        <Route path="/profile" element={<Profile/>} />
      </Routes>
    </Router>

    </>
  );
}

export default App
