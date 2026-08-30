import React, { useState, useEffect } from "react";
import { Map, MapMarker, MapPopup, MapControls } from "./MapcnMap";
import { FaHeart, FaStar } from "react-icons/fa6";
import { MapPin, Compass, Navigation } from "lucide-react";

// Default coordinates for popular cities as immediate fallback
const CITY_COORDINATES = {
  mumbai: [72.8777, 19.0760],
  delhi: [77.2090, 28.6139],
  bangalore: [77.5946, 12.9716],
  bengaluru: [77.5946, 12.9716],
  goa: [73.8567, 15.2993],
  pune: [73.8567, 18.5204],
  hyderabad: [78.4867, 17.3850],
  kolkata: [88.3639, 22.5726],
  chennai: [80.2707, 13.0827],
  jaipur: [75.7873, 26.9124],
  agra: [78.0081, 27.1767],
  manali: [77.1887, 32.2432],
  shimla: [77.1734, 31.1048],
  udaipur: [73.7125, 24.5854],
  london: [-0.1276, 51.5074],
  "new york": [-74.0060, 40.7128],
  paris: [2.3522, 48.8566],
  tokyo: [139.6917, 35.6895],
  dubai: [55.2708, 25.2048]
};

export default function LocationMap({
  landmark = "",
  city = "",
  title = "",
  rent = "",
  ratings = 0,
  category = "",
  image1 = "",
  className = ""
}) {
  // Default to Delhi or lookup match
  const normalizedCity = city.toLowerCase().trim();
  const fallbackCoords = CITY_COORDINATES[normalizedCity] || [77.2090, 28.6139];

  const [coords, setCoords] = useState(fallbackCoords);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(true);
  const [geoAddress, setGeoAddress] = useState("");

  useEffect(() => {
    let isMounted = true;
    const fetchCoordinates = async () => {
      setLoading(true);
      const query = [landmark, city].filter(Boolean).join(", ");
      
      if (!query) {
        setLoading(false);
        return;
      }

      try {
        // Geocode using OpenStreetMap Nominatim
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
        );
        const data = await response.json();

        if (isMounted && data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          setCoords([lon, lat]);
          setGeoAddress(data[0].display_name);
        } else {
          // If landmark + city search yields no direct match, retry with city only
          const cityResponse = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`
          );
          const cityData = await cityResponse.json();
          if (isMounted && cityData && cityData.length > 0) {
            setCoords([parseFloat(cityData[0].lon), parseFloat(cityData[0].lat)]);
            setGeoAddress(cityData[0].display_name);
          }
        }
      } catch (err) {
        console.error("Geocoding error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCoordinates();

    return () => {
      isMounted = false;
    };
  }, [landmark, city]);

  return (
    <div className={`w-[95%] md:w-[80%] my-6 flex flex-col gap-4 ${className}`}>
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <MapPin className="text-red-500 w-6 h-6" /> Where you'll be
        </h2>
        <p className="text-base text-gray-600 font-medium">
          {landmark ? `${landmark.toUpperCase()}, ${city.toUpperCase()}` : city.toUpperCase()}
        </p>
        {geoAddress && (
          <p className="text-xs text-gray-400 truncate max-w-2xl">{geoAddress}</p>
        )}
      </div>

      <div className="w-full h-[420px] rounded-2xl shadow-md border border-gray-200 overflow-hidden relative">
        <Map
          center={coords}
          zoom={14}
          pitch={30}
          loading={loading}
          theme="light"
          className="w-full h-full"
        >
          <MapMarker
            longitude={coords[0]}
            latitude={coords[1]}
            onClick={() => setShowPopup((prev) => !prev)}
          >
            {/* Custom Airbnb Map Pin Badge */}
            <div className="flex flex-col items-center group cursor-pointer drop-shadow-xl">
              <div className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1 border border-white transform transition duration-200 group-hover:scale-105 group-hover:bg-red-600">
                <MapPin className="w-3.5 h-3.5" />
                <span>Rs.{rent}</span>
              </div>
              <div className="w-2 h-2 bg-red-600 rotate-45 -mt-1 border-r border-b border-white"></div>
            </div>
          </MapMarker>

          {showPopup && (
            <MapPopup
              longitude={coords[0]}
              latitude={coords[1]}
              onClose={() => setShowPopup(false)}
            >
              <div className="flex flex-col gap-2 min-w-[200px]">
                {image1 && (
                  <img
                    src={image1}
                    alt={title}
                    className="w-full h-28 object-cover rounded-lg"
                  />
                )}
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold uppercase text-red-500">
                    {category || "Stay"}
                  </span>
                  <h3 className="font-bold text-sm text-gray-900 line-clamp-1">
                    {title || "Property Location"}
                  </h3>
                  <p className="text-xs text-gray-600 font-medium">
                    {landmark}, {city}
                  </p>
                  <div className="flex items-center justify-between mt-1 text-xs font-semibold">
                    <span className="text-gray-900">Rs.{rent} / day</span>
                    <span className="flex items-center gap-1 text-yellow-600">
                      <FaStar className="text-yellow-500 w-3 h-3" />
                      {ratings || 5.0}
                    </span>
                  </div>
                </div>
              </div>
            </MapPopup>
          )}

          <MapControls position="bottom-right" />
        </Map>
      </div>
    </div>
  );
}
