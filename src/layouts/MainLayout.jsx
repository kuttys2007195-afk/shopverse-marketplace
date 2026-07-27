import React from 'react';
import { Outlet } from 'react-router-dom';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';

const MainLayout = () => {
    return (
        <>
            <Navigation />
            <main className="flex-grow-1">
                <Outlet />
            </main>
            <Footer />
        </>
    );
};

export default MainLayout;
