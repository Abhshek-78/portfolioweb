import React from 'react'
import { BrowserRouter } from "react-router-dom";
import App from './App.tsx'
import ReactDOM from 'react-dom/client'
import { AuthProvider } from "../src/context/AuthContext.tsx";

import './index.css' 



ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
    <BrowserRouter>
        <App />
    </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>,

)