import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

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

ReactDOM.render(<Routers />, document.getElementById('root'));
export default Routers;