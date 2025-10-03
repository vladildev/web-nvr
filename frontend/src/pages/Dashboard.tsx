import React, { useEffect } from "react";
import Header from "@/components/Header";
import CameraGrid from "@/components/CameraGrid";

const Dashboard: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-grow">
        <CameraGrid />
      </main>
    </div>
  );
};

export default Dashboard;
