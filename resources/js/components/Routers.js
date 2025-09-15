import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'; //check n decide which component to show

import Home from './Home';
import Welcome from './Welcome';
import Signup from './Signup';

function Routers() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Signup />} />
                <Route path="/welcome" element={<Welcome />} />
                <Route path="/home" element={<Home />} />
            </Routes>
        </Router>
    );
}

//ReactDOM.render(<Routers />, document.getElementById('root')); //blade has also id root, so it will succeed
export default Routers;