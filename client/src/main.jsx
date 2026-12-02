import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, Guard, Layout } from './core';
import { ConversationDetail, ConversationList } from './chat';
import { Forbidden, Home, Login, NotFound } from './public';
import './styles.css';
createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="login" element={<Login/>}/><Route path="forbidden" element={<Forbidden/>}/><Route element={<Guard roles={['customer']}/>}><Route path="conversations" element={<ConversationList/>}/><Route path="conversations/:id" element={<ConversationDetail/>}/></Route><Route element={<Guard roles={['admin']}/>}><Route path="admin/conversations" element={<ConversationList/>}/><Route path="admin/conversations/:id" element={<ConversationDetail/>}/></Route><Route path="*" element={<NotFound/>}/></Route></Routes></AuthProvider></BrowserRouter>);
