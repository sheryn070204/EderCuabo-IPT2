/**
 * First we will load all of this project's JavaScript dependencies which
 * includes React and other helpers. It's a great starting point while
 * building robust, powerful web applications using React + Laravel.
 */

//require('./bootstrap');

/**
 * Next, we will create a fresh React component instance and attach it to
 * the page. Then, you may begin adding components to this application
 * or customize the JavaScript scaffolding to fit your unique needs.
 */

//require('./components/Example');

//require('./components/Routers');


require('./bootstrap');

// Import React and ReactDOM
//import React from 'react';
//import ReactDOM from 'react-dom';

// Import your Routers component
////import Routers from './components/Routers';

// Render your React app
///if (document.getElementById('app')) {
    //ReactDOM.render(<Routers />, document.getElementById('app'));
//}






//import React from 'react';
//import ReactDOM from 'react-dom/client';
//import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Pages
//function Welcome() {
    //return <h1>Welcome to my life</h1>;
//}

//function Home() {
    //return <h1>Welcome Home</h1>;
//}

//function App() {
    //return (
        //<BrowserRouter>
            //<Routes>
                //<Route path="/welcome" element={<Welcome />} />
                //<Route path="/home" element={<Home />} />
            //</Routes>
        //</BrowserRouter>
    //);
//}

// Render React into the #app div in app.blade.php
//ReactDOM.createRoot(document.getElementById('app')).render(<App />);




import React from 'react';
import { createRoot } from 'react-dom/client';  // use createRoot in becoz Ihave React 18
import Routers from './components/Routers';

const container = document.getElementById('app');
//root.render(<h1>Hello World from React!</h1>);

if (container) {
    const root = createRoot(container); 
    root.render(<Routers />);           
}
