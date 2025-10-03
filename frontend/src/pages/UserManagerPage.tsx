import React from "react";
import Header from "@/components/Header";
import UserManager from "@/components/UserManger";

const SiteManagerPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto">
        <UserManager />
      </main>
    </div>
  );
};

export default SiteManagerPage;
