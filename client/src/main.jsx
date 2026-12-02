import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, Layout } from './core';
import { Forbidden, Home, Login, NotFound } from './public';
import './styles.css';
createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="login" element={<Login/>}/><Route path="forbidden" element={<Forbidden/>}/><Route path="*" element={<NotFound/>}/></Route></Routes></AuthProvider></BrowserRouter>);
