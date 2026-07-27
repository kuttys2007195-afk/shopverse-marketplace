import React from 'react';
import HeroSection from '../components/landing/HeroSection';
import FeaturedCategories from '../components/landing/FeaturedCategories';
import TrendingProducts from '../components/landing/TrendingProducts';
import WhyChooseUs from '../components/landing/WhyChooseUs';
import Testimonials from '../components/landing/Testimonials';

const Home = () => {
    return (
        <div className="bg-light pb-5">
            <HeroSection />
            <FeaturedCategories />
            <TrendingProducts />
            <WhyChooseUs />
            <Testimonials />
        </div>
    );
};

export default Home;
