import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, Guard, Layout } from './core';
import { ConversationDetail, ConversationList } from './chat';
import { Account, BookingDetail, BookingList, Gallery, Gateway, PaymentResult } from './bookings';
import { Forbidden, Home, Login, NotFound } from './public';
import './styles.css';
createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="login" element={<Login/>}/><Route path="forbidden" element={<Forbidden/>}/><Route element={<Guard roles={['customer']}/>}><Route path="account" element={<Account/>}/><Route path="conversations" element={<ConversationList/>}/><Route path="conversations/:id" element={<ConversationDetail/>}/><Route path="bookings" element={<BookingList/>}/><Route path="bookings/:id" element={<BookingDetail/>}/><Route path="bookings/:id/gallery" element={<Gallery/>}/><Route path="payments/result" element={<PaymentResult/>}/><Route path="payments/:id" element={<Gateway/>}/></Route><Route element={<Guard roles={['admin']}/>}><Route path="admin/conversations" element={<ConversationList/>}/><Route path="admin/conversations/:id" element={<ConversationDetail/>}/><Route path="admin/bookings" element={<BookingList/>}/><Route path="admin/bookings/:id" element={<BookingDetail/>}/><Route path="admin/bookings/:id/gallery" element={<Gallery/>}/></Route><Route path="*" element={<NotFound/>}/></Route></Routes></AuthProvider></BrowserRouter>);
