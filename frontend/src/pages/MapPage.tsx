import Header from "@/components/Header";
import Map from "@/components/Map";

const MapPage: React.FC = () => {
  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex-grow">
        <Map />
      </div>
    </div>
  );
};

export default MapPage;
