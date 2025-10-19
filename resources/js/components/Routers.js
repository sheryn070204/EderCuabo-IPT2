import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom'; //check n decide which component to show

import Home from './Home';
import Welcome from './Welcome';
//import Signup from './Signup';
import UserForm from './UserForm';
import Signup from './Signup';
import Login from './Login';
import Student from './Student';
import SystemSettings from './SystemSettings';
import Faculty from './Faculty';
import ProfileSettings from './ProfileSettings';
function Routers() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/student" element={<Student />} />
                <Route path="/system-settings" element={<SystemSettings />} />
                <Route path="/profile-settings" element={<ProfileSettings />} />
                <Route path="/userform" element={<UserForm />} />
                <Route path="/welcome" element={<Welcome />} />
                <Route path="/home" element={<Home />} />
                <Route path="/faculty" element={<Faculty />} />    
            </Routes>
        </Router>
    );
}

//ReactDOM.render(<Routers />, document.getElementById('root')); //blade has also id root, so it will succeed
export default Routers;