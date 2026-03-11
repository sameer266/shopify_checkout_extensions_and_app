import React, { useEffect, useState } from "react";

export function TopBar() {
  // State to store shop info
  const [shopInfo, setShopInfo] = useState({
    name: "Loading...",

  });

  // State to track authentication
  const [authenticated, setAuthenticated] = useState(true);

  useEffect(() => {
    fetch("/api/store/info")
      .then((res) => {
        if (res.status === 401) {
          setAuthenticated(false);
          return null;
        }

        return res.json();
      })
      .then((data) => {
        if (data) {
            console.log("Shop info fetched:", data.data[0]);
        
          setShopInfo({
            name: data.data[0].name,
      
         
          });
        }
      })
      .catch((err) => {
        console.error("Error fetching shop info:", err);
      });
  }, []);

  if (!authenticated) {
    return <div>Please login to Shopify to see store info.</div>;
  }

  return (
    <div
      style={{
    
        marginBottom: 30,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "black",
        color: "white",
        padding: "12px 20px",
         position: "fixed",
  
        left: 0,
        right: 0,
        zIndex: 1000,
      }}
    >
      {/* Left side: Store name */}
      <div>
        <h3>{shopInfo.name}</h3>
      </div>


      
    </div>
  );
}