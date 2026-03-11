import React from 'react';
import HomeIcon from '@mui/icons-material/Home';
import StoreIcon from '@mui/icons-material/Store';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';
import { NavLink } from 'react-router-dom';

export function SideBar() {
  return (
    <div
      style={{
        width: '200px',
        height: '100vh',
        backgroundColor: '#f4f6f8',
        padding: '20px',
        boxSizing: 'border-box',
        position: 'fixed', // keeps sidebar fixed
        top: 50,
        left: 0,
      }}
    >
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <li>
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              color: 'black',
              padding: '10px',
              borderRadius: '5px',
            }}
          >
            <HomeIcon /> Home
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/products"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              color: 'black',
              padding: '10px',
              borderRadius: '5px',
            }}
          >
            <StoreIcon /> Products
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/orders"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              color: 'black',
              padding: '10px',
              borderRadius: '5px',
            }}
          >
            <ShoppingCartIcon /> Orders
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/customers"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              color: 'black',
              padding: '10px',
              borderRadius: '5px',
            }}
          >
            <PeopleIcon /> Customers
          </NavLink>
        </li>
      </ul>
    </div>
  );
}