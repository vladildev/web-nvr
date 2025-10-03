import React from "react";
import Header from "@/components/Header";
import SiteManager from "@/components/SiteManager";

const SiteManagerPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto">
        <SiteManager />
      </main>
    </div>
  );
};

export default SiteManagerPage;
