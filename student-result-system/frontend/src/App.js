import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import AddStudent from './pages/AddStudent';
import EditStudent from './pages/EditStudent';
import Results from './pages/Results';
import AddResult from './pages/AddResult';
import ViewResult from './pages/ViewResult';
import './App.css';

function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <div className="app-wrapper">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/"                 element={<Dashboard />} />
            <Route path="/students"         element={<Students />} />
            <Route path="/students/add"     element={<AddStudent />} />
            <Route path="/students/edit/:id" element={<EditStudent />} />
            <Route path="/results"          element={<Results />} />
            <Route path="/results/add"      element={<AddResult />} />
            <Route path="/results/:id"      element={<ViewResult />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
