console.log('ROUTERS FILE IS LOADING!!!');
alert('Routers.js loaded!');

import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

import Home from './Home';
import Welcome from './Welcome';

function Routers() {
    return (
        <Router>
            <Routes>
                <Route path="/welcome" element={<Welcome />} />
                <Route path="/home" element={<Home />} />
                <Route path="/" element={<Welcome />} />
            </Routes>
        </Router>
    );
}

ReactDOM.render(<Routers />, document.getElementById('root'));