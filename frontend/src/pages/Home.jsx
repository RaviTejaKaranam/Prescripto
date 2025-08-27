import React from "react";
import Header from "../components/Header";
import SpecialityMenu from "../components/SpecialityMenu";
import TopDoctors from "../components/TopDoctors";
import Banner from "../components/Banner";

const Home = () => {
  return (
    <section>
      <Header />
      <SpecialityMenu />
      <TopDoctors />
      <Banner />
    </section>
  );
};

export default Home;
