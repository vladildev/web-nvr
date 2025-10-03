import React from "react";
import Header from "@/components/Header";
import CameraManager from "@/components/CameraManager";

const CameraManagerPage: React.FC = () => {

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto">
        <CameraManager />
      </main>
    </div>
  );
};

export default CameraManagerPage;
